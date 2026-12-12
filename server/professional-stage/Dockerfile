# Synthetic staging only; existing service, same private database and routes.
FROM python:3.12.8-slim-bookworm
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1 OPENBLAS_NUM_THREADS=1 OMP_NUM_THREADS=1 MKL_NUM_THREADS=1
RUN apt-get update && apt-get install -y --no-install-recommends r-base-core r-cran-psych r-cran-lavaan r-cran-jsonlite r-cran-gparotation ca-certificates && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY server/professional-stage/requirements-hosted.txt /tmp/nalia-requirements.txt
RUN pip install --no-cache-dir -r /tmp/nalia-requirements.txt
COPY server/ /app/server/
COPY assets/ /app/assets/
COPY nalia-amf-demo.html nalia-aml-demo.html nalia-bfkt-demo.html nalia-amg-demo.html /app/
COPY nalia-local-expert-analysis.html /app/
RUN useradd --system --create-home --uid 10001 nalia && chmod -R a+rX /app
USER nalia
RUN Rscript --vanilla -e 'stopifnot(all(vapply(c("psych","lavaan","jsonlite","GPArotation"),requireNamespace,logical(1),quietly=TRUE)))'
EXPOSE 10000
CMD ["sh","-c","exec gunicorn --chdir server/professional-stage --bind 0.0.0.0:${PORT:-10000} --workers 1 --threads 4 --timeout 60 'hosted:create_hosted_app()'"]
