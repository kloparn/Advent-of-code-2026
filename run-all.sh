#!/usr/bin/env bash

startTime=$(node -e 'process.stdout.write(process.hrtime.bigint().toString())')
totalFailed=0
dayNames=()
dayPids=()
dayLogs=()
dayResults=()
dayTimes=()
dayStatuses=()

tempDir=$(mktemp -d "${TMPDIR:-/tmp}/aoc-run-all.XXXXXX")
if [ "$?" -ne 0 ]; then
    printf 'Could not create a temporary directory\n' >&2
    exit 1
fi

cleanup() {
    for file in "${dayLogs[@]}" "${dayResults[@]}"; do
        if [ -f "$file" ]; then
            rm -f "$file"
        fi
    done
    rmdir "$tempDir"
}
trap cleanup EXIT

# -------------- Run each day --------------------
for day in day-*/index.ts; do
    if [ ! -f "$day" ]; then
        continue
    fi

    index=${#dayNames[@]}
    logFile="$tempDir/$index.log"
    resultFile="$tempDir/$index.result"

    dayNames+=("$day")
    dayLogs+=("$logFile")
    dayResults+=("$resultFile")

    printf 'Started %s\n' "$day"

    (
        node --input-type=commonjs -e '
            const { spawnSync } = require("child_process");
            const { writeFileSync } = require("fs");
            const start = process.hrtime.bigint();
            const result = spawnSync(process.execPath, [process.argv[1]], { stdio: "inherit" });
            const elapsed = Number(process.hrtime.bigint() - start) / 1e9;
            const status = result.status === null ? 1 : result.status;

            if (result.error) console.error(result.error.message);
            if (result.signal) console.error("Terminated by " + result.signal);

            writeFileSync(process.argv[2], status + " " + elapsed.toFixed(4) + "\n");
            process.exitCode = status;
        ' "$day" "$resultFile" > "$logFile" 2>&1
    ) &

    dayPids+=("$!")
done

# -------------- Wait for each day --------------------
for i in "${!dayPids[@]}"; do
    if wait "${dayPids[$i]}"; then
        waitStatus=0
    else
        waitStatus=$?
        totalFailed=1
    fi

    if [ -f "${dayResults[$i]}" ]; then
        read -r dayStatus dayElapsed < "${dayResults[$i]}"
    else
        dayStatus=$waitStatus
        dayElapsed=0
        totalFailed=1
        printf 'Could not read the result for %s\n' "${dayNames[$i]}" >&2
    fi

    dayStatuses+=("$dayStatus")
    dayTimes+=("$dayElapsed")
done

endTime=$(node -e 'process.stdout.write(process.hrtime.bigint().toString())')
totalElapsed=$(node -e '
    const start = BigInt(process.argv[1]);
    const end = BigInt(process.argv[2]);
    process.stdout.write((Number(end - start) / 1e9).toFixed(4));
' "$startTime" "$endTime")

# -------------- Output and summary --------------------
printf '\nResults\n'
for i in "${!dayNames[@]}"; do
    printf '\nOutput from %s\n' "${dayNames[$i]}"
    if [ -f "${dayLogs[$i]}" ]; then
        cat "${dayLogs[$i]}"
    else
        printf 'No output log was created\n'
        totalFailed=1
    fi

    if [ "${dayStatuses[$i]}" -eq 0 ]; then
        printf '%s: %s seconds (finished)\n' "${dayNames[$i]}" "${dayTimes[$i]}"
    else
        printf '%s: %s seconds (failed with exit code %s)\n' \
            "${dayNames[$i]}" "${dayTimes[$i]}" "${dayStatuses[$i]}"
    fi
done

printf '\nTotal elapsed: %s seconds\n' "$totalElapsed"

exit "$totalFailed"
