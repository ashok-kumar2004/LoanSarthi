import os
import redis
import json
from dotenv import load_dotenv

load_dotenv()

# Connect to Redis
REDIS_HOST = os.getenv("REDIS_HOST", "localhost")
REDIS_PORT = int(os.getenv("REDIS_PORT", 6379))

try:
    redis_client = redis.Redis(host=REDIS_HOST, port=REDIS_PORT, db=0, decode_responses=True)
    redis_client.ping()
    print("Connected to Redis successfully.")
except redis.ConnectionError:
    print("Warning: Could not connect to Redis. Caching will be disabled.")
    redis_client = None

def get_cached_analysis(document_hash: str):
    """Retrieves cached LLM analysis to save API costs."""
    if not redis_client:
        return None
    
    cache_key = f"analysis:{document_hash}"
    cached_data = redis_client.get(cache_key)
    if cached_data:
        print("Cache HIT - returning analysis from Redis.")
        return json.loads(cached_data)
    
    print("Cache MISS.")
    return None

def set_cached_analysis(document_hash: str, analysis_data: dict, ttl_seconds: int = 86400):
    """Caches LLM analysis for 24 hours."""
    if not redis_client:
        return False
        
    cache_key = f"analysis:{document_hash}"
    redis_client.setex(cache_key, ttl_seconds, json.dumps(analysis_data))
    return True
