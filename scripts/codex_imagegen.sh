#!/usr/bin/env bash
# Generate single or batch pixel-art images via local `codex exec` built-in `$imagegen`.
# Usage:
#   Single:
#     scripts/codex_imagegen.sh "<prompt>" "<output.png>"
#     scripts/codex_imagegen.sh --prompt "<text>" --out "<output.png>" [options]
#   Batch (v6 prompts / cards):
#     scripts/codex_imagegen.sh --batch-v6 [--only events|officials|cards] [--category c1,c2] \
#       [--keys k1,k2] [--jobs 3] [--limit N] [--raw-dir assets/raw/v6] [--out-dir <dir>] [options]
#
# Common options:
#   --model <model>       Pass `-m <model>` to `codex exec`
#   --reasoning <effort>  Codex model_reasoning_effort (default: low)
#   --sandbox <mode>      Codex sandbox mode (default: workspace-write)
#   --timeout <sec>       Per-image timeout in seconds (default: 300)
#   --retries <n>         Retries on transient non-quota failure (default: 1)
#   --min-bytes <bytes>   Minimum valid image size in bytes (default: 15360)
#   --prompts <path>      Prompts JSON path (default: scripts/art_prompts_v6.json)
#   --out-dir <dir>       Explicit batch output dir (overrides <raw-dir>/<only>)
#   --log-dir <dir>       Per-image log dir (default: <out-dir|raw-dir>/.codex_logs)
#   --aspect <ratio>      Optional explicit aspect ratio note (e.g. 16:9 or 3:4)
#   --force               Regenerate even if output/raw image already exists
#   --dry-run             Print planned jobs without calling codex
#   -h, --help            Show help

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"

MODE="single"
PROMPT=""
OUT_PATH=""
ONLY="events"
CATEGORIES=""
KEYS=""
JOBS=3
LIMIT=0
RAW_DIR="$ROOT_DIR/assets/raw/v6"
OUT_DIR=""
PROMPTS_JSON="$ROOT_DIR/scripts/art_prompts_v6.json"
LOG_DIR=""
MODEL=""
REASONING="low"
SANDBOX="workspace-write"
TIMEOUT_SEC=300
RETRIES=1
MIN_BYTES=15360
ASPECT=""
FORCE=0
DRY_RUN=0

usage() {
  sed -n '2,24p' "${BASH_SOURCE[0]}" | sed 's/^# \{0,1\}//'
}

POSITIONAL=()
while [[ $# -gt 0 ]]; do
  case "$1" in
    --batch-v6) MODE="batch"; shift ;;
    --prompt) PROMPT="${2:?missing value for --prompt}"; shift 2 ;;
    --out) OUT_PATH="${2:?missing value for --out}"; shift 2 ;;
    --only) ONLY="${2:?missing value for --only}"; shift 2 ;;
    --category|--batch) CATEGORIES="${2:?missing value for $1}"; shift 2 ;;
    --keys) KEYS="${2:?missing value for --keys}"; shift 2 ;;
    --jobs|-j) JOBS="${2:?missing value for $1}"; shift 2 ;;
    --limit) LIMIT="${2:?missing value for --limit}"; shift 2 ;;
    --raw-dir) RAW_DIR="${2:?missing value for --raw-dir}"; shift 2 ;;
    --out-dir) OUT_DIR="${2:?missing value for --out-dir}"; shift 2 ;;
    --prompts) PROMPTS_JSON="${2:?missing value for --prompts}"; shift 2 ;;
    --log-dir) LOG_DIR="${2:?missing value for --log-dir}"; shift 2 ;;
    --model|-m) MODEL="${2:?missing value for $1}"; shift 2 ;;
    --reasoning) REASONING="${2:?missing value for --reasoning}"; shift 2 ;;
    --sandbox|-s) SANDBOX="${2:?missing value for $1}"; shift 2 ;;
    --timeout) TIMEOUT_SEC="${2:?missing value for --timeout}"; shift 2 ;;
    --retries) RETRIES="${2:?missing value for --retries}"; shift 2 ;;
    --min-bytes) MIN_BYTES="${2:?missing value for --min-bytes}"; shift 2 ;;
    --aspect) ASPECT="${2:?missing value for --aspect}"; shift 2 ;;
    --force) FORCE=1; shift ;;
    --dry-run) DRY_RUN=1; shift ;;
    -h|--help) usage; exit 0 ;;
    --) shift; POSITIONAL+=("$@"); break ;;
    -*) echo "[codex_imagegen] Unknown option: $1" >&2; usage >&2; exit 2 ;;
    *) POSITIONAL+=("$1"); shift ;;
  esac
done

if [[ "$MODE" == "single" && ${#POSITIONAL[@]} -gt 0 ]]; then
  [[ -z "$PROMPT" ]] && PROMPT="${POSITIONAL[0]}"
  [[ -z "$OUT_PATH" && ${#POSITIONAL[@]} -ge 2 ]] && OUT_PATH="${POSITIONAL[1]}"
fi

if ! command -v codex >/dev/null 2>&1; then
  echo "[codex_imagegen] ERROR: 'codex' CLI not found in PATH." >&2
  exit 127
fi

if [[ -z "$LOG_DIR" ]]; then
  if [[ -n "$OUT_DIR" ]]; then
    LOG_DIR="$OUT_DIR/.codex_logs"
  else
    LOG_DIR="$RAW_DIR/.codex_logs"
  fi
fi

# Validate image magic bytes (PNG/JPEG/WebP) and minimum file size; print "<fmt> <WxH> <KB>".
verify_image() {
  local file_path="$1"
  local min_bytes="$2"
  node --input-type=module -e '
import fs from "node:fs";
const [file, minStr] = process.argv.slice(1);
const min = Number(minStr);
if (!fs.existsSync(file)) process.exit(1);
const st = fs.statSync(file);
if (!st.isFile() || st.size < min) {
  console.error(`too small (${st.size} < ${min})`);
  process.exit(1);
}
const fd = fs.openSync(file, "r");
const head = Buffer.alloc(16);
fs.readSync(fd, head, 0, 16, 0);
fs.closeSync(fd);
const isPng = head[0]===0x89 && head[1]===0x50 && head[2]===0x4e && head[3]===0x47;
const isJpg = head[0]===0xff && head[1]===0xd8 && head[2]===0xff;
const isWebp = head.slice(0,4).toString("ascii")==="RIFF" && head.slice(8,12).toString("ascii")==="WEBP";
if (!isPng && !isJpg && !isWebp) {
  console.error("invalid image header");
  process.exit(1);
}
let dim = "?x?";
let fmt = isPng ? "png" : isJpg ? "jpeg" : "webp";
try {
  const { default: sharp } = await import("sharp");
  const m = await sharp(file).metadata();
  if (m.width && m.height) dim = `${m.width}x${m.height}`;
  if (m.format) fmt = m.format;
} catch {}
console.log(`${fmt} ${dim} ${(st.size / 1024).toFixed(1)}KB`);
' "$file_path" "$min_bytes"
}

is_quota_error() {
  local log_file="$1"
  [[ -f "$log_file" ]] && grep -qiE '(http[/ ]*429|status[: =]+429|error[: =]+429|rate[_ -]?limit|resource_exhausted|quota exceeded|usage limit|too many requests)' "$log_file"
}

# Build full `$imagegen ...` instruction and invoke `codex exec`.
# Returns: 0 success, 3 quota/rate-limit error, 1 other failure.
generate_one() {
  local key="$1"
  local raw_prompt="$2"
  local target_path="$3"
  local aspect_hint="$4"
  local log_file="$5"

  local abs_target
  abs_target="$(node -e 'const p=require("path"); console.log(p.resolve(process.argv[1]));' "$target_path")"
  local out_dir out_base
  out_dir="$(dirname "$abs_target")"
  out_base="$(basename "$abs_target")"

  mkdir -p "$out_dir" "$(dirname "$log_file")"

  if [[ "$FORCE" -eq 0 && -f "$abs_target" ]]; then
    local info
    if info="$(verify_image "$abs_target" "$MIN_BYTES" 2>/dev/null)"; then
      echo "[SKIP] $key -> $out_base ($info)"
      return 0
    fi
  fi

  local aspect_clause=""
  if [[ -n "$aspect_hint" ]]; then
    aspect_clause=" Generate as a single ${aspect_hint} full-bleed canvas."
  fi

  # Collapse newlines to clean single spaces for consistent single-block tool invocation.
  local flat_prompt
  flat_prompt="$(printf '%s' "$raw_prompt" | tr '\r\n' '  ' | sed -E 's/[[:space:]]+/ /g; s/^ //; s/ $//')"

  local full_prompt
  full_prompt='$imagegen '"${flat_prompt}${aspect_clause}"' Save it to "./'"${out_base}"'". Use the built-in image generation tool, not the Image API. Copy the generated image directly to "./'"${out_base}"'" as-is (do not crop, resize, search for image tools, or touch any other files).'

  if [[ "$DRY_RUN" -eq 1 ]]; then
    echo "[DRY] $key -> $abs_target (prompt ${#full_prompt} chars)"
    return 0
  fi

  local attempt=0
  local max_attempts=$((RETRIES + 1))
  while [[ $attempt -lt $max_attempts ]]; do
    attempt=$((attempt + 1))
    rm -f "$abs_target"

    local cmd=(codex exec --ephemeral --skip-git-repo-check --color never -c 'approval_policy="never"' -c "model_reasoning_effort=\"${REASONING}\"" -s "$SANDBOX" -C "$out_dir")
    [[ -n "$MODEL" ]] && cmd+=(-m "$MODEL")
    cmd+=("$full_prompt")

    local rc=0
    local t0 t1 dt
    t0="$(date +%s)"
    if command -v timeout >/dev/null 2>&1 && [[ "$TIMEOUT_SEC" -gt 0 ]]; then
      timeout --kill-after=15 "${TIMEOUT_SEC}s" "${cmd[@]}" </dev/null >"$log_file" 2>&1 || rc=$?
    else
      "${cmd[@]}" </dev/null >"$log_file" 2>&1 || rc=$?
    fi
    t1="$(date +%s)"
    dt=$((t1 - t0))

    if [[ -f "$abs_target" ]]; then
      local info
      if info="$(verify_image "$abs_target" "$MIN_BYTES" 2>/dev/null)"; then
        echo "[PASS] $key -> $out_base ($info, ${dt}s, attempt ${attempt}/${max_attempts})"
        return 0
      fi
    fi

    if is_quota_error "$log_file"; then
      echo "[QUOTA] $key (exit=${rc}, ${dt}s) — see $log_file" >&2
      rm -f "$abs_target"
      return 3
    fi

    echo "[RETRY] $key failed (exit=${rc}, ${dt}s, attempt ${attempt}/${max_attempts}) — see $log_file" >&2
    rm -f "$abs_target"
    [[ $attempt -lt $max_attempts ]] && sleep 2
  done

  echo "[FAIL] $key exhausted ${max_attempts} attempt(s) — see $log_file" >&2
  return 1
}

if [[ "$MODE" == "single" ]]; then
  if [[ -z "$PROMPT" || -z "$OUT_PATH" ]]; then
    echo "[codex_imagegen] ERROR: single mode requires <prompt> and <output.png>." >&2
    usage >&2
    exit 2
  fi
  base_key="$(basename "$OUT_PATH")"
  generate_one "${base_key%.*}" "$PROMPT" "$OUT_PATH" "$ASPECT" "$LOG_DIR/${base_key%.*}.log"
  exit $?
fi

# Batch v6 mode
if [[ "$ONLY" != "events" && "$ONLY" != "officials" && "$ONLY" != "cards" ]]; then
  echo "[codex_imagegen] ERROR: --only must be 'events', 'officials', or 'cards', got '$ONLY'." >&2
  exit 2
fi

if [[ ! -f "$PROMPTS_JSON" ]]; then
  echo "[codex_imagegen] ERROR: prompts JSON not found: $PROMPTS_JSON" >&2
  exit 2
fi

if [[ -n "$OUT_DIR" ]]; then
  TARGET_DIR="$OUT_DIR"
else
  TARGET_DIR="$RAW_DIR/$ONLY"
fi
mkdir -p "$TARGET_DIR" "$LOG_DIR"

DEFAULT_ASPECT="$ASPECT"
if [[ -z "$DEFAULT_ASPECT" ]]; then
  if [[ "$ONLY" == "events" || "$ONLY" == "cards" ]]; then
    DEFAULT_ASPECT="16:9 widescreen"
  else
    DEFAULT_ASPECT="3:4 vertical"
  fi
fi

# Extract filtered missing keys as NUL-delimited or line-delimited JSON records.
WORK_LIST="$(mktemp)"
STOP_FLAG="$(mktemp -u)"
RESULTS_FILE="$(mktemp)"
cleanup() {
  rm -f "$WORK_LIST" "$STOP_FLAG" "$RESULTS_FILE"
  local pids
  pids="$(jobs -pr 2>/dev/null || true)"
  if [[ -n "$pids" ]]; then
    kill $pids 2>/dev/null || true
    wait $pids 2>/dev/null || true
  fi
}
trap cleanup EXIT INT TERM

node --input-type=module -e '
import fs from "node:fs";
import path from "node:path";

const [promptsPath, only, targetDir, catsCsv, keysCsv, minStr, forceStr, limitStr, outFile] = process.argv.slice(1);
const minBytes = Number(minStr);
const force = forceStr === "1";
const limit = Number(limitStr);
const data = JSON.parse(fs.readFileSync(promptsPath, "utf8"));
const list = data[only];
if (!Array.isArray(list)) {
  console.error(`Invalid prompts array for "${only}"`);
  process.exit(2);
}
const catSet = catsCsv ? new Set(catsCsv.split(",").map((s) => s.trim()).filter(Boolean)) : null;
const keySet = keysCsv ? new Set(keysCsv.split(",").map((s) => s.trim()).filter(Boolean)) : null;
const exts = [".png", ".jpg", ".jpeg", ".webp", ".PNG", ".JPG", ".JPEG", ".WEBP"];

function hasExisting(key) {
  for (const ext of exts) {
    const p = path.join(targetDir, key + ext);
    if (fs.existsSync(p)) {
      const st = fs.statSync(p);
      if (st.isFile() && st.size >= minBytes) return p;
    }
  }
  return null;
}

let skipped = 0;
const todo = [];
for (const item of list) {
  if (catSet && !catSet.has(item.category || item.batch)) continue;
  if (keySet && !keySet.has(item.key)) continue;
  if (!force && hasExisting(item.key)) {
    skipped += 1;
    continue;
  }
  todo.push({ key: item.key, prompt: item.prompt });
  if (limit > 0 && todo.length >= limit) break;
}

fs.writeFileSync(outFile, todo.map((x) => JSON.stringify(x)).join("\n") + (todo.length ? "\n" : ""));
console.log(`[codex_imagegen] target=${only} total_todo=${todo.length} already_present=${skipped} dir=${targetDir}`);
' "$PROMPTS_JSON" "$ONLY" "$TARGET_DIR" "$CATEGORIES" "$KEYS" "$MIN_BYTES" "$FORCE" "$LIMIT" "$WORK_LIST"

TOTAL_TODO="$(wc -l < "$WORK_LIST" | tr -d ' ')"
if [[ "$TOTAL_TODO" -eq 0 ]]; then
  echo "[codex_imagegen] Nothing to generate — all requested images already exist."
  exit 0
fi

run_item() {
  local line="$1"
  if [[ -f "$STOP_FLAG" ]]; then
    return 0
  fi
  local key prompt
  key="$(node -e 'console.log(JSON.parse(process.argv[1]).key)' "$line")"
  prompt="$(node -e 'console.log(JSON.parse(process.argv[1]).prompt)' "$line")"

  local rc=0
  generate_one "$key" "$prompt" "$TARGET_DIR/${key}.png" "$DEFAULT_ASPECT" "$LOG_DIR/${key}.log" || rc=$?
  if [[ "$rc" -eq 0 ]]; then
    echo "PASS $key" >> "$RESULTS_FILE"
  elif [[ "$rc" -eq 3 ]]; then
    echo "QUOTA $key" >> "$RESULTS_FILE"
    touch "$STOP_FLAG"
  else
    echo "FAIL $key" >> "$RESULTS_FILE"
  fi
}

echo "[codex_imagegen] Launching ${TOTAL_TODO} job(s) with concurrency=${JOBS}, timeout=${TIMEOUT_SEC}s, retries=${RETRIES}..."
active=0
while IFS= read -r line; do
  [[ -z "$line" ]] && continue
  if [[ -f "$STOP_FLAG" ]]; then
    echo "[codex_imagegen] Stop flag set (quota/rate limit hit); not scheduling remaining items." >&2
    break
  fi
  run_item "$line" &
  active=$((active + 1))
  if [[ "$active" -ge "$JOBS" ]]; then
    wait -n 2>/dev/null || true
    active=$((active - 1))
  fi
done < "$WORK_LIST"
wait || true

pass_cnt="$(grep -c '^PASS ' "$RESULTS_FILE" 2>/dev/null || true)"
fail_cnt="$(grep -c '^FAIL ' "$RESULTS_FILE" 2>/dev/null || true)"
quota_cnt="$(grep -c '^QUOTA ' "$RESULTS_FILE" 2>/dev/null || true)"
echo "[codex_imagegen] DONE — pass=${pass_cnt} fail=${fail_cnt} quota=${quota_cnt} todo=${TOTAL_TODO}"

if [[ "$quota_cnt" -gt 0 ]]; then
  exit 3
fi
if [[ "$fail_cnt" -gt 0 ]]; then
  exit 1
fi
exit 0
