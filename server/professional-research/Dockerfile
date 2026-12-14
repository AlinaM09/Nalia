FROM python:3.12-slim
WORKDIR /app
COPY prelaunch.py collector.py centralizer_prelaunch.py research_admin.py test_prelaunch.py ./
RUN python -m unittest -v test_prelaunch && pip install --no-cache-dir 'gunicorn==23.0.0'
RUN useradd --system --uid 10001 nalia
USER nalia
CMD ["sh","-c","exec gunicorn --bind 0.0.0.0:${PORT:-10000} --workers 1 --threads 2 prelaunch:application"]
