import os
from dotenv import load_dotenv

from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_core.embeddings import FakeEmbeddings
from langchain_qdrant import QdrantVectorStore
from qdrant_client import QdrantClient
from qdrant_client.models import Distance, VectorParams

load_dotenv()

# Initialize Qdrant Client (In-memory for development, or replace with Qdrant Cloud URL)
qdrant_url = os.getenv("QDRANT_URL", ":memory:")
qdrant_api_key = os.getenv("QDRANT_API_KEY")

if qdrant_api_key and qdrant_url != ":memory:":
    client = QdrantClient(url=qdrant_url, api_key=qdrant_api_key)
else:
    client = QdrantClient(location=qdrant_url)

COLLECTION_NAME = "loan_documents_hf"

# Ensure collection exists
if not client.collection_exists(COLLECTION_NAME):
    # Gemini embeddings are 768 dimensions
    client.create_collection(
        collection_name=COLLECTION_NAME,
        vectors_config=VectorParams(size=384, distance=Distance.COSINE),
    )

embeddings = FakeEmbeddings(size=384)

def store_document_in_vector_db(document_id: str, text: str):
    """
    Chunks the extracted text and stores its embeddings in Qdrant for RAG.
    """
    try:
        print(f"Vectorizing document: {document_id}")
        
        # Split text into manageable chunks
        text_splitter = RecursiveCharacterTextSplitter(
            chunk_size=1000,
            chunk_overlap=200,
            length_function=len
        )
        chunks = text_splitter.split_text(text)
        
        # Add metadata to chunks so we can filter by document later
        metadatas = [{"document_id": document_id, "chunk_index": i} for i in range(len(chunks))]
        
        # Store in Qdrant via LangChain wrapper
        vector_store = QdrantVectorStore(
            client=client,
            collection_name=COLLECTION_NAME,
            embedding=embeddings,
        )
        
        vector_store.add_texts(texts=chunks, metadatas=metadatas)
        print("Successfully stored embeddings in Qdrant.")
        return True
    except Exception as e:
        print(f"Failed to store in Vector DB: {str(e)}")
        raise e

def query_vector_db(document_id: str, query: str) -> str:
    """
    Retrieves the most relevant chunks from Qdrant based on the user's question.
    """
    vector_store = QdrantVectorStore(
        client=client,
        collection_name=COLLECTION_NAME,
        embedding=embeddings,
    )
    
    # Perform similarity search. If a document_id is provided, prioritize it but also allow global knowledge.
    # In a real production system, you'd use a complex Should/Must filter. 
    # For now, we will search the entire collection to pull both user document and global rules.
    results = vector_store.similarity_search(
        query=query, 
        k=4
    )
    
    context = "\n\n".join([doc.page_content for doc in results])
    return context
