"""Memory-bounded adapter for ADMET-AI 1.4.0, preserving the upstream
prediction, scaling, ensemble averaging, features and DrugBank code.

Checkpoint references replace eager retention of all models. At prediction
time the original Chemprop predictor receives each original checkpoint loaded
on CPU, in the same order. Only checkpoint lifetime is changed.
The caller MUST serialize construction and prediction (the app lock does).
"""
from dataclasses import dataclass
import gc
import ctypes

def release_memory():
    gc.collect()
    try:
        # Available on the Linux/glibc Render image; optional elsewhere.
        ctypes.CDLL(None).malloc_trim(0)
    except (AttributeError, OSError):
        pass

@dataclass(frozen=True)
class CheckpointRef:
    path: str
    device: object
    def eval(self):
        return self

def initialize(upstream):
    original_loader = upstream.load_checkpoint
    original_scalers = upstream.load_scalers
    original_args = upstream.load_args
    def lazy_load(path, device):
        return CheckpointRef(path, device)
    def bounded_call(function):
        def read(*args, **kwargs):
            try:
                return function(*args, **kwargs)
            finally:
                release_memory()
        return read
    upstream.load_checkpoint = lazy_load
    upstream.load_scalers = bounded_call(original_scalers)
    upstream.load_args = bounded_call(original_args)
    try:
        model = upstream.ADMETModel(num_workers=0, cache_molecules=False)
        if not model.model_lists or not all(
            group and all(isinstance(item, CheckpointRef) for item in group)
            for group in model.model_lists
        ):
            raise RuntimeError("Unexpected upstream model layout")
        return model
    finally:
        upstream.load_checkpoint = original_loader
        upstream.load_scalers = original_scalers
        upstream.load_args = original_args
        release_memory()

def predict(upstream, model, smiles):
    original = upstream.predict
    def bounded_predict(model, *args, **kwargs):
        if not isinstance(model, CheckpointRef):
            raise RuntimeError("Unexpected eager model in low-memory inference")
        loaded = upstream.load_checkpoint(path=model.path, device=model.device).eval()
        try:
            return original(model=loaded, *args, **kwargs)
        finally:
            del loaded
            release_memory()
    upstream.predict = bounded_predict
    try:
        return model.predict(smiles=smiles)
    finally:
        upstream.predict = original
        release_memory()
