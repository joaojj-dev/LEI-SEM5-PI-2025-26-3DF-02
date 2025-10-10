#!/bin/sh
project_root="/mnt/c/Users/dinis/RiderProjects/LEI-SEM5-PI-2025-26-3DF-02"
cd "$project_root" || exit
echo "LOG: Generate Plantuml Diagrams"
exportFormat="svg"
#monochrome="true"
extra="-SdefaultFontSize=20 -SkeepAspectRatio"
#extra="-SdefaultFontName=Times New Roman -SdefaultFontSize=10"

# Configurar o caminho do Graphviz
export GRAPHVIZ_DOT=/usr/bin/dot

# Processamento de arquivos individuais
find "$project_root/docs" -name "*.puml" -type f | while read -r aFile; do
  #-Smonochrome=$monochrome
  echo "Processing file: $aFile"
  parent_folder=$(dirname "$aFile")
  output_folder="$parent_folder/../svg"
  mkdir -p "$output_folder"
  java -jar "$project_root/libs/plantuml-1.2023.1.jar" $extra -tsvg "$aFile" -o "$output_folder"
done

echo "Finished"