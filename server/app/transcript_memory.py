from typing import List
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_community.vectorstores import FAISS
from langchain_huggingface import HuggingFaceEmbeddings
from langchain_core.documents import Document
from .config import settings


class TranscriptMemory:
    def __init__(self):
        self.embeddings = HuggingFaceEmbeddings(model_name=settings.embedding_model)
        self.splitter = RecursiveCharacterTextSplitter(chunk_size=500, chunk_overlap=100)
        self.vectorstore = None

    def rebuild(self, transcript_chunks: List[str]) -> None:
        full_text = "\n".join(transcript_chunks).strip()
        if not full_text:
            self.vectorstore = None
            return

        split_chunks = self.splitter.split_text(full_text)
        docs = [Document(page_content=chunk) for chunk in split_chunks]
        self.vectorstore = FAISS.from_documents(docs, self.embeddings)

    def retrieve(self, query: str, k: int = 4) -> List[str]:
        if not self.vectorstore:
            return []
        docs = self.vectorstore.similarity_search(query, k=k)
        return [doc.page_content for doc in docs]


transcript_memory = TranscriptMemory()