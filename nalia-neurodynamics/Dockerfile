FROM python:3.12-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY engine.py app.py ./
COPY static ./static
COPY examples ./examples
COPY generate_demo.py generate_experimental.py ./
RUN python generate_demo.py && python generate_experimental.py
ENV PYTHONDONTWRITEBYTECODE=1
CMD ["sh", "-c", "exec uvicorn app:app --limit-concurrency 12 --host 0.0.0.0 --port ${PORT:-8000}"]
