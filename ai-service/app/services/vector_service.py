import os
from dotenv import load_dotenv
from langchain_community.document_loaders import TextLoader
from langchain.text_splitter import RecursiveCharacterTextSplitter
from langchain_google_genai import GoogleGenerativeAIEmbeddings
from langchain_qdrant import QdrantVectorStore
from qdrant_client import QdrantClient
from qdrant_client.models import Distance, VectorParams

load_dotenv()

# Initialize Qdrant Client (In-memory for development, or replace with Qdrant Cloud URL)
qdrant_url = os.getenv("QDRANT_URL", ":memory:")
client = QdrantClient(qdrant_url)

COLLECTION_NAME = "loan_documents"

# Ensure collection exists
if not client.collection_exists(COLLECTION_NAME):
    # Gemini embeddings are 768 dimensions
    client.create_collection(
        collection_name=COLLECTION_NAME,
        vectors_config=VectorParams(size=768, distance=Distance.COSINE),
    )

embeddings = GoogleGenerativeAIEmbeddings(model="models/embedding-001")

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
    
    # Perform similarity search, filtering strictly by the specific document
    results = vector_store.similarity_search(
        query=query, 
        k=3, 
        filter={"must": [{"key": "metadata.document_id", "match": {"value": document_id}}]}
    )
    
    context = "\n\n".join([doc.page_content for doc in results])
    return context
