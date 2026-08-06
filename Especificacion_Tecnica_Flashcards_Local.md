# **Especificación Técnica y Ciclo de Vida del Software (SDLC)** 

_Proyecto: Local Flashcards & Spaced Repetition Ecosystem (Web & Mobile) Arquitectura: Local-First / Hybrid-Sync_ 

## **1. Elicitación y Análisis de Requisitos** 

### **1.1. Requerimientos Funcionales (RF)** 

- **RF-01 (Gestión de Contenido):** Crear, editar y organizar mazos/tarjetas con soporte para formato Cloze ({{c1::respuesta}}). 

- **RF-02 (Algoritmo de Aprendizaje):** Implementar el motor FSRS (Free Spaced Repetition Scheduler) para el cálculo dinámico de intervalos de repaso (Again, Hard, Good, Easy). 

- **RF-03 (Generación Autónoma):** Módulo de IA local para generar tarjetas enriquecidas (texto/imágenes) desde temas, texto plano o documentos. 

- **RF-04 (Sincronización Local-First):** Lectura/escritura en base de datos local del cliente con sincronización eventual de ReviewLogs al servidor FastAPI. 

- **RF-05 (Multiplataforma):** Interfaz optimizada para web (teclado/atajos) y móvil (gestos/swipe). 

### **1.2. Requerimientos No Funcionales (RNF)** 

- **RNF-01 (Latencia):** Transición entre tarjetas durante el estudio menor a 50 ms. 

- **RNF-02 (Privacidad y Autonomía):** Funcionalidad completa de estudio sin conexión a Internet. 

- **RNF-03 (Mantenibilidad):** Repositorio unificado (Monorepo) con lógica de negocio compartida en TypeScript. 

## **2. Recomendación y Selección de Modelos para Ollama** 

Para ejecutar IA en local de manera fluida, la elección del modelo depende del hardware disponible en el host/servidor local (VRAM de la tarjeta gráfica o RAM unificada). 

|**Modelo**|**Parámetros**|**VRAM Requerida**|**Casos de Uso**<br>**Recomendados**|**Notas de**<br>**Rendimiento**|
|---|---|---|---|---|
|Qwen 2.5|7b|~5 GB - 6 GB|Elección Principal.<br>Estructura JSON<br>impecable y sintaxis<br>Cloze.|El más preciso para<br>no romper el<br>esquema JSON que<br>FastAPI espera.|
|Llama 3.2|3b|~2.5 GB - 3 GB|Servidores<br>modestos, laptops<br>sin GPU dedicada o<br>ejecución ágil.|Muy rápido; requiere<br>prompts estrictos<br>para asegurar el<br>formato JSON.|
|Gemma 2|9b|~7 GB - 8 GB|Razonamiento<br>complejo y<br>explicaciones<br>lingüísticas|Excelente para<br>generar contexto<br>adicional en el<br>reverso de la tarjeta.|



profundas. Llama 3.2 1b < 1.5 GB Pruebas Capacidad de ultrarrápidas u razonamiento Opción On-Device limitada, usar solo (Móvil). para plantillas simples. 

**Veredicto Técnico:** Para el backend en FastAPI se recomienda gemma4:latest (o en su versión 3b si hay limitaciones de VRAM) debido a su alineación nativa con formatos estandarizados como JSON mode. 

## **3. Arquitectura y Modelo de Datos** 

### **3.1. Stack Tecnológico (Monorepo)** 

- **apps/web:** Next.js (PWA). 

- **apps/mobile:** React Native con Expo. 

- **packages/core:** Lógica compartida FSRS, parser Cloze y tipos en TypeScript. 

- **services/backend:** FastAPI (Python) + SQLAlchemy + Ollama / ComfyUI Client. 

### **3.2. Esquema de Base de Datos (Relacional / SQLite)** 

CREATE TABLE decks ( id TEXT PRIMARY KEY, title TEXT NOT NULL, description TEXT, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ); 

CREATE TABLE cards ( id TEXT PRIMARY KEY, deck_id TEXT NOT NULL, card_type TEXT DEFAULT 'cloze', front_text TEXT NOT NULL, cloze_text TEXT, back_text TEXT, image_path TEXT, FOREIGN KEY(deck_id) REFERENCES decks(id) ON DELETE CASCADE ); 

CREATE TABLE review_logs ( id TEXT PRIMARY KEY, card_id TEXT NOT NULL, rating INTEGER NOT NULL, -- 1: Again, 2: Hard, 3: Good, 4: Easy state INTEGER NOT NULL,  -- New, Learning, Review, Relearning reviewed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, FOREIGN KEY(card_id) REFERENCES cards(id) ON DELETE CASCADE ); 

## **4. Implementación del Core** 

### **4.1. Parser Cloze (packages/core/src/cloze.ts)** 

export interface ClozeResult { front: string; answers: string[]; } 

export function parseCloze(clozeText: string): ClozeResult { const regex = /\{\{c\d+::(.*?)\}\}/g; const answers: string[] = []; 

const front = clozeText.replace(regex, (_, match) => { answers.push(match); return "______"; }); 

return { front, answers }; } 

### **4.2. Endpoint FastAPI con Ollama (services/backend/main.py)** 

from fastapi import FastAPI, HTTPException from pydantic import BaseModel import requests 

app = FastAPI() 

OLLAMA_URL = "http://localhost:11434/api/generate" MODEL_NAME = "gemma4:latest" 

class CardGenRequest(BaseModel): topic: str count: int = 5 

@app.post("/api/cards/generate") def generate_cards(data: CardGenRequest): prompt = f"""Eres un tutor educativo. Genera {data.count} tarjetas sobre '{data.topic}'. Responde EXCLUSIVAMENTE en formato JSON con la siguiente estructura: {{ "cards": [ {{ "cloze_text": "El concepto {{{{c1::definición}}}} es...", "back_text": "Explicación breve del concepto." }} ] }}""" 

try: 

res = requests.post(OLLAMA_URL, json={ 

"model": MODEL_NAME, 

"prompt": prompt, 

"format": "json", "stream": False 

}) return res.json() except Exception as e: raise HTTPException(status_code=500, detail=str(e)) 

## **5. Estrategia de Pruebas y Despliegue** 

- **Pruebas Unitarias:** Evaluación de parseCloze() ante múltiples corchetes y variaciones de sintaxis. Validación del cálculo FSRS (verificar que un rating '1' devuelva un intervalo corto y un rating '4' amplíe el intervalo). 

- **Pruebas de Integración:** Validación del comportamiento del JSON de Ollama cuando genera caracteres especiales o comillas. 

- **Despliegue Local:** Servidor local mediante docker-compose.yml montando FastAPI y asignando el passthrough de la GPU (nvidia-container-toolkit) para Ollama y ComfyUI. Aplicación móvil empaquetada como APK estático para instalación rápida en red local. 

