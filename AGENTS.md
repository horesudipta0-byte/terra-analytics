# AGENTS.md

# AI-Powered Geospatial Feature Extraction & 3D Visualization Platform

Version: 1.0

Author:
Project Owner: Sudipta Hore

---

# Project Goal

Develop an enterprise-grade web platform capable of processing large geospatial datasets (up to and beyond 1 GB), automatically extracting terrain and object features using AI, visualizing both 2D GIS and 3D Point Cloud data, generating professional map layouts and reports, and providing an intuitive interface usable by both GIS professionals and non-technical clients.

The application should resemble a modern commercial GIS platform rather than a research prototype.

The entire application must be modular, scalable, production-ready and easy to maintain.

---

# Primary Objective

The system must allow users to upload:

- DSM
- DTM
- Orthomosaic / Orthoimage
- Point Cloud (LAS / LAZ)

Then automatically:

- Process datasets
- Detect features
- Extract polygons
- Generate statistics
- Visualize in 2D
- Visualize in 3D
- Generate reports
- Export GIS products

without requiring GIS expertise from the user.

---

# Functional Modules

The application consists of the following modules.

## 1. Dashboard

Landing page

Contains

- Project Overview
- Upload Dataset
- Processing Status
- Recent Projects
- AI Notifications
- Dataset Summary
- Storage Information
- Quick Access Cards

---

## 2. Dataset Upload Module

Supports

DSM

DTM

Orthophoto

Point Cloud

Supported formats

Raster

- tif
- geotiff

Point Cloud

- las
- laz

Vector

- shp
- geojson
- gpkg

Maximum upload

Minimum

1 GB

Architecture should support

5 GB+

Chunk upload required.

Use resumable uploads.

Backend should stream uploads.

Never keep entire file in RAM.

---

## 3. AI Processing Engine

After upload

Automatically perform

Dataset validation

Coordinate System Validation

Missing File Detection

Raster Alignment

DSM-DTM Registration

Orthophoto Validation

Point Cloud Integrity

Ground Filtering

Terrain Generation

Feature Extraction

Polygon Simplification

Statistics Calculation

Generate Processing Logs

All long operations must execute asynchronously.

Never block UI.

---

## 4. Feature Extraction

Extract

Buildings

Roads

Trees

Vegetation

Ground

Bare Earth

Water (future)

Buildings

Polygon Fill

Red

Outline

Yellow

Trees

Green Polygon

Centroid Dot

Green

Road Classification

Asphalt

Mud Road

Concrete Road

Unknown Road

Future support

Railways

Powerlines

Drainage

---

## 5. Terrain Analysis

Raster Tools dropdown

Must include

Hillshade

Slope

Aspect

NDVI

FCC

DSM

DTM

Elevation Difference

Contours

TIN

Future

Watershed

Viewshed

Cut Fill

---

## 6. Map Viewer

2D GIS Viewer

Main visualization component.

Capabilities

Zoom

Pan

Rotation

Measure

Layer Manager

Opacity

Search

Coordinate Display

Scale Bar

North Arrow

Mini Map

Toggle Layers

Feature Selection

Popup Information

Required Layer Toggles

Buildings

Trees

Roads

DSM

DTM

Orthophoto

NDVI

FCC

Hillshade

Point Cloud Footprint

Drawing Tools

---

## 7. Point Cloud Viewer

Independent Viewer

Not embedded inside map.

Should resemble professional LiDAR software.

Required Controls

Orbit

Pan

Zoom

FPS

Top View

Front View

Side View

Reset Camera

RGB

Intensity

Classification

Elevation Color

Point Size

Point Budget

Clip Box

Measurement

Cross Section

Height Profile

Bounding Box

Fullscreen

Recommended

Potree

or

Cesium + Potree

---

## 8. Analytics Module

Display

Charts

Tables

Area Statistics

Building Count

Road Length

Vegetation Coverage

Average Height

Maximum Height

Minimum Height

Elevation Histogram

Pie Charts

Bar Charts

Time Statistics

---

## 9. AI Chat Assistant

Embedded chatbot.

Must understand natural language.

Examples

Show Buildings

Hide Trees

Only Roads

Generate Report

Export DWG

Open Point Cloud

Calculate Tree Area

Highlight Highest Building

Zoom to Building

Measure Road

Switch to NDVI

Use LLM Tool Calling.

Never fabricate data.

Always retrieve data from backend.

If unavailable

Respond

"I cannot determine this from the uploaded dataset."

---

## 10. Report Generator

Professional PDF.

Structure

Page 1

Company Logo

Project Title

Study Area

Date

Prepared By

---

Page 2

Study Area Map Layout

North Arrow

Legend

Scale

Coordinates

Overview Table

---

Page 3+

One feature per page

Buildings

Map Layout

Statistics Table

Area

Count

Average Height

Maximum Height

Coverage %

Roads

Map Layout

Road Length

Road Type

Statistics

Trees

Map Layout

Tree Count

Coverage

Average Canopy

Future

Water

Utilities

---

## 11. Map Layout Export

Professional GIS Layout

Contains

Map Frame

Legend

North Arrow

Scale

Coordinate Grid

Title

Company Logo

Projection

Metadata

Export

PDF

PNG

TIFF

DWG

DXF

SVG

---

# UI Layout

Three-column responsive layout.

---------------------------------------------------

Left Sidebar

Dashboard

Upload

Analytics

Reports

Map Layout

Settings

---------------------------------------------------

Center

2D Map Viewer

---------------------------------------------------

Right

3D Point Cloud Viewer

---------------------------------------------------

Bottom

Processing Logs

AI Assistant

Status

---------------------------------------------------

Theme

Professional

Light

Cream

White

Soft Yellow

Accent

Golden

Minimal shadows

Rounded cards

Glass effects only where appropriate.

Avoid dark themes.

---

# Frontend Architecture

Use

Next.js

React

TypeScript

TailwindCSS

shadcn/ui

React Query

React Hook Form

Zustand

OpenLayers

or

MapLibre

Potree

Three.js

Deck.GL where useful

Folder

frontend/

app/

components/

features/

hooks/

lib/

services/

store/

types/

styles/

public/

tests/

---

# Backend Architecture

Python

FastAPI

Folder

backend/

api/

core/

models/

schemas/

services/

workers/

tasks/

pipelines/

database/

storage/

utils/

tests/

---

# AI Pipeline

Separate module

backend/pipelines/

Modules

dataset_validation.py

terrain_processing.py

pointcloud_processing.py

feature_extraction.py

road_detection.py

building_detection.py

vegetation_detection.py

statistics.py

report_generation.py

layout_export.py

chat_tools.py

Every module must be independently testable.

---

# Database

PostgreSQL

PostGIS

Redis

Store

Projects

Datasets

Processing Status

Extracted Features

Metadata

Reports

User Sessions

---

# File Storage

Never store inside repository.

Use

uploads/

cache/

exports/

reports/

logs/

---

# Queue

Celery

Redis

Long running tasks

Never run on request thread.

---

# API Design

REST

/api/upload

/api/process

/api/projects

/api/report

/api/features

/api/chat

/api/export

/api/statistics

/api/layout

/api/pointcloud

OpenAPI documentation mandatory.

---

# AI Coding Rules

Coding agent must

Never create monolithic files.

Maximum file size

400 lines.

Functions

Maximum

50 lines.

Every module documented.

Every function typed.

Every API validated.

No duplicated logic.

Use dependency injection.

---

# Error Handling

Must gracefully handle

Corrupt LAS

Missing DSM

Invalid CRS

Memory Overflow

Timeout

GPU unavailable

Partial upload

Interrupted upload

Unsupported format

Every error should return

JSON

message

code

solution

---

# Logging

Use structured logging.

Every processing step logged.

Store

Execution Time

Memory

CPU

GPU

Warnings

Errors

---

# Testing

Testing required before merge.

Backend

pytest

Coverage

90%

Frontend

Vitest

Playwright

End-to-End

Upload

Processing

Rendering

Report

Export

Point Cloud

Chatbot

Stress Test

Large Upload

Network Failure

Browser Compatibility

Chrome

Firefox

Edge

Safari

---

# AI Hallucination Prevention

The coding agent must never invent outputs.

Rules

Never fabricate extracted features.

Never generate fake statistics.

Never create fake reports.

Never estimate heights.

Never create polygons without data.

Always retrieve values from processing outputs.

Chatbot must use Retrieval-Augmented Generation (RAG) over project data.

If information unavailable

Respond honestly.

Every AI response should include confidence.

High

Medium

Low

If confidence below threshold

Return uncertainty.

---

# Security

Authentication

JWT

HTTPS

Rate Limiting

Input Validation

Virus Scan Uploads

SQL Injection Protection

XSS Protection

CSRF Protection

CORS

Content Security Policy

Secrets in environment variables only.

---

# Performance

Upload

Chunked

Streaming

Lazy Loading

Tile Rendering

WebGL Rendering

Background Processing

Caching

Pagination

Virtualized Tables

Progressive Point Cloud Loading

---

# Git Workflow

Repository Structure

/frontend

/backend

/docs

/scripts

/tests

/.github

Git Strategy

main

Stable production

develop

Integration

feature/*

Individual features

bugfix/*

Bug fixes

release/*

Release preparation

hotfix/*

Production fixes

Branch Naming

feature/upload-module

feature/map-viewer

feature/report-generator

feature/chatbot

Commit Convention

feat:

fix:

docs:

style:

test:

refactor:

perf:

ci:

chore:

Example

feat(upload): implement chunk upload

fix(pointcloud): correct LAS parser

---

# CI/CD

GitHub Actions

Run

Formatting

Lint

Type Check

Tests

Coverage

Build

Docker Build

Deploy Preview

Fail merge if tests fail.

---

# Documentation

Maintain

README.md

API.md

ARCHITECTURE.md

DEPLOYMENT.md

DATAFLOW.md

Every public function documented.

---

# Deliverable

The final product should feel comparable to enterprise GIS software such as

ArcGIS Pro

ArcGIS Online

Bentley ContextCapture

Pix4D

Trimble Business Center

while remaining intuitive enough for first-time users.

The coding agent should prioritize maintainability, correctness, scalability, modularity, and production readiness over rapid implementation.
