"""Render the warm-up's local basemap from an OpenStreetMap XML extract.

Usage: python scripts/render-campus-map.py path/to/campus.osm (requires Pillow).
The extract must cover app/practice/map-bounds.json. Data © OpenStreetMap
contributors, https://www.openstreetmap.org/copyright.
"""

import json
import sys
from pathlib import Path
from xml.etree import ElementTree

from PIL import Image, ImageDraw

root = Path(__file__).resolve().parents[1]
bounds = json.loads((root / "app/practice/map-bounds.json").read_text())
width, height = 1750, 1500


def project(node):
    lon, lat = float(node.get("lon")), float(node.get("lat"))
    x = (lon - bounds["west"]) / (bounds["east"] - bounds["west"])
    y = (bounds["north"] - lat) / (bounds["north"] - bounds["south"])
    return round(x * width), round(y * height)


osm = ElementTree.parse(sys.argv[1])
nodes = {node.get("id"): project(node) for node in osm.iter("node")}
ways = []
for way in osm.iter("way"):
    tags = {tag.get("k"): tag.get("v") for tag in way.findall("tag")}
    points = [nodes[ref.get("ref")] for ref in way.findall("nd") if ref.get("ref") in nodes]
    if len(points) >= 2:
        ways.append((tags, points))

image = Image.new("RGB", (width, height), "#e5e6d8")
draw = ImageDraw.Draw(image)
for tags, points in ways:
    if points[0] != points[-1]:
        continue
    if tags.get("leisure") in {"park", "pitch", "golf_course"} or tags.get("landuse") in {"grass", "forest", "meadow", "recreation_ground"} or tags.get("natural") == "wood":
        draw.polygon(points, fill="#a9c7a4")
    if tags.get("natural") == "water":
        draw.polygon(points, fill="#9ecbd0")

for tags, points in ways:
    if tags.get("building") and points[0] == points[-1]:
        draw.polygon(points, fill="#ccc7b9")
        draw.line(points, fill="#aca99e", width=2)

paths = {"footway", "path", "steps", "cycleway", "pedestrian"}
major_roads = {"primary", "secondary", "secondary_link", "tertiary"}
for tags, points in ways:
    if tags.get("highway") in paths:
        draw.line(points, fill="#faf7e9", width=4)

streets = [(tags["highway"], points) for tags, points in ways
           if tags.get("highway") in major_roads | {"residential", "unclassified", "service"}]
for outline in (True, False):
    for kind, points in streets:
        stroke = 16 if kind in major_roads else 8
        color = "#b2b4a7" if outline else "#f9f6e8"
        draw.line(points, fill=color, width=stroke + (4 if outline else 0), joint="curve")

output = root / "public/practice/campus-map.webp"
output.parent.mkdir(parents=True, exist_ok=True)
image.resize((1050, 900), Image.Resampling.LANCZOS).save(output, quality=88, method=6)
