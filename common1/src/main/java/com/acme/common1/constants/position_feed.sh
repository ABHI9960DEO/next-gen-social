#!/bin/bash/

set -e

error_exist() {
  echo "[ ERROR ] $1"
  exit 1
}


echo "script started"

echo "script started"

start_time = "script started : $(date + '%H:%M:%S')"
base_path="/blob_data/mas/source/"
filename="MASDK24P.DAT"
DB_PORT="5432"


if [ ! -f "${base_path}${filename}" ]; then
  error_exist "${base_path}${filename} is empty"
fi

if [ ! -s "${base_path}${filename}" ]; then
  error_exist "${base_path}${filename} is empty"
fi

log "Password successfully retrieved from azure keyvault"
echo "Attempting to retrieved password from azure keyvault $(date +'%H:%M:%S')"

source config.sh
set_db_config

if [ $? -ne 0 ]; then
  error_exist "unknown hostname : $hostname"
fi

echo "hostname : $hostname"
echo "current database : $database"

echo "Password successfully retrieved from azure keyvault : $(date +'%H:%M:%S')"

OUTPUT_DIR="${base_path}position_feed_outbound"
HEADER_FILE="${base_path}${filename}"
intmed_file="${OUTPUT_DIR}/intermediate.txt"


psql_output=$(PGPASSWORD=$password psql -h "hostname" -p "$DB_PORT" -U "$username" -d "database" -t -A -F "," -c "select manager_code, file_name from
mas.manager_file_name where job_name='MASDK24P' and active = true;")

declare -A datamap

while IFS=read -r record; do
    man_code=$(echo "$record" | cut -d ',' -f1)
    filename=$(echo "$record" | cut -d ',' -f2)

    datamap["${man_code}"]="filename"

  done <<< "$psql_output"

backup_dir="${base_path}position_feed_backup"
mkdir -p "$backup_dir"


shopt -u nullglob
mkdir -p "$OUTPUT_DIR"
function_status=$(PGPASSWORD=$password psql -h "$hostname" -p "$DB_PORT" -U $username -d $database -t -A -F "" "call mas.generate_position_feed('0');" | tr -d '[:space:]')

if [ "$function_status" == "success" ]; then
    echo "generate_position_feed success"
else
  echo "failed"
  fi

PGPASSWORD=$password psql -h "$hostname" -p "$DB_PORT" -U $username -d $database -t -A -F "" -c "select * from mas.apl_pos_file_name_out_mv;" > "$intmed_file"
intput_file="$intmed_file"
override_d155="M155"

declare -A headers

while IFS=read -r header_line || [ -n "$header_line" ]; do
key="$header_line:23:5"

if [[ "$key" == "M156 "]]; then
    header="${header_line:0:20}${override_d155}"
    else
      header="${header_line}"
fi

headers["key"] ="$header"

done < "$HEADER_FILE"

declare -A record_counts
while IFS= read -r line1; do
    if [ ${#line1} -ge 5 ]; then

      key_char="${line1:80:5}"
      safe_key_char="$(echo "$key_char" | tr -cd '[:alnum:]')"

      if [[ -n "${datamap[$safe_key_char]}" ]]; then
        matched_key="$safe_key_char"
        head_key="${matched_key:0:5}"
      else
        if [[ ${#safe_key_char} -eq 5 ]]; then
          prefix="${safe_key_char:0:4}"

          if [[ -n "$datamap[$prefix]" ]]; then
            matched_key="prefix"
            head_key="${matched_key:0:4}"
          fi
        fi

        if [[ -z "$matched_key" && ${#safe_key_char} -eq 4 ]]; then
          for map_key in "${#datamap[@]}"; do
            if [[ ${#map_key} -eq 5 && "${map_key:0:4}"=="$safe_key_char" ]]; then
              matched_key="$map_key"
              head_key="${matched_key:0:4}"
              break
            fi
          done
        fi
      fi

      if [[ -n "$matched_key" ]]; then
        output_file="${OUTPUT_DIR}/${datamap[$matched_key]}"

        if [ ! -f "$output_file" ]; then
          echo "${headers[$head_key]}" > "output_file"
          record_counts["$matched_key"]=0
        fi
        echo "${line1:0:80}" >> "$output_file"
        record_counts["$matched_key"]=$((record_counts["matched_key"] + 1))
      fi
    fi

done < $intput_file


for key in "${!record_counts[@]}"; do
  echo "Key : $key"
  echo "datamap[$key] = ${datamap[$key]}"
  output_file="${OUTPUT_DIR}/${datamap[$key]}"
  if [ ! -f "$output_file" ]; then
    touch output_file
  fi

  printf "%010d\n""${record_counts[$key]}" >> "$output_file"
done

for key in "${!datamap[@]}"; do
    out_file="${OUTPUT_DIR}/${datamap[$key]}"
    short_key="${key:0:5}"
    header="${headers[$short_key]}"

    if [ -z "$headeer" ] && [ ! -f "$out_file" ]; then
      printf "%010d\n" 0 > "$out_file"
    else
      if [ ! -f "$out_file" ]; then
        echo "${headers[$short_key]}" > "out_file"
      fi

      if [ ! -f "$out_file" ] || [ "$(wc -l < "out_file")" -eq 1 ]; then
        printf "%010d\n" 0 >> "$out_file"
      fi

    fi
done

  rm -f $intmed_file