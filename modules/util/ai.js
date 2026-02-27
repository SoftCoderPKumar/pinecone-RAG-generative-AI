const { RecursiveCharacterTextSplitter } = require("@langchain/textsplitters");
const { GoogleGenerativeAIEmbeddings } = require('@langchain/google-genai');
const { OllamaEmbeddings } = require("@langchain/ollama");
const { TaskType } = require("@google/generative-ai");
const { Pinecone } = require('@pinecone-database/pinecone');
const { PineconeStore } = require('@langchain/pinecone');
const { GoogleGenAI } = require("@google/genai");

const exportData = {}
const history = []
exportData.splitterInstance = async (configInfo = {}) => {
    const fields = {
        chunkSize: configInfo?.chunkSize || 1000,
        chunkOverlap: configInfo?.chunkOverlap || 200,
        keepSeparator: configInfo?.keepSeparator || true,
        separators: configInfo?.separators || ["\n\n", "\n", ".", "!", "?", " ", ""]
    }
    return new RecursiveCharacterTextSplitter(fields);
}

exportData.embedderInstance = async () => {
    switch (process.env.EMBEDDER_TYPE) {

        case "google":
            return new GoogleGenerativeAIEmbeddings({
                modelName: "gemini-embedding-001", // Optional, defaults to latest model
                // taskType: TaskType.RETRIEVAL_DOCUMENT,  // Optional, defaults to TaskType.RETRIEVAL_DOCUMENT. Specifies the type of task for which the embeddings will be used, which can help the model generate more relevant embeddings.
                // title: "Document title", // Optional, but can help improve embedding quality for certain models. If provided, it will be included in the metadata of the generated embedding.
                // stripNewLines: true, // Optional, defaults to false. Whether to remove newlines from the input text before generating embeddings.
            });
        case "llama2":
            return new OllamaEmbeddings({
                model: "llama2",
                dimensions: 1024,
                maxConcurrency: 5,
                baseUrl: "http://localhost:11434", // Default value
            })
        default:
            throw new Error("Invalid EMBEDDER_TYPE specified in environment variables.");
    }
};

exportData.generativeAiInstance = async () => {
    switch (process.env.GENERATIVE_AI_TYPE) {
        case "GoogleGenAI":
            return new GoogleGenAI({});
        default:
            throw new Error("Unsupported generative AI type");
    }
};

exportData.vectorStoreInstance = async () => {
    switch (process.env.VECTOR_DB_TYPE) {

        case "pinecone":
            const pinecone = new Pinecone();
            return pinecone.Index(process.env.PINECONE_INDEX_NAME);

        default:
            throw new Error("Invalid VECTOR_DB_TYPE specified in environment variables.");
    }
}

exportData.uploadToVectorStore = async (chunkedDocs, embedder, vectorStore) => {
    switch (process.env.VECTOR_DB_TYPE) {
        case "pinecone":
            return await PineconeStore.fromDocuments(chunkedDocs, embedder, {
                pineconeIndex: vectorStore,
                maxConcurrency: 5,
            });

        default:
            throw new Error("Invalid VECTOR_DB_TYPE specified in environment variables.");
    }
}


exportData.transformQuery = async (question, ai) => {
    try {
        history.push({
            role: 'user',
            parts: [{ text: question }]
        })
        const response = await ai.models.generateContent({
            model: "gemini-3-flash-preview",
            contents: history,
            generationConfig: {
                maxOutputTokens: 100, // Stop the model from "thinking" too long
                temperature: 0.1,    // Low temperature makes the response faster/more direct
            },
            config: {
                systemInstruction: `You are a query rewriting expert. Based on the provided chat history, rephrase the "Follow Up user Question" into a complete, standalone question that can be understood without the chat history.
    Only output the rewritten question and nothing else.`,
            },
        });

        history.pop()

        return response.text
    }
    catch (error) {
        if (error.status === 429) {
            throw new Error("Quota exceeded! Try again in a few seconds.");
        } else {
            throw new Error("An error occurred: " + error.message);
        }
    }
}



exportData.chattingWithAI = async (queries, ai) => {
    try {
        history.push({
            role: 'user',
            parts: [{ text: queries }]
        })
        const response = await ai.models.generateContent({
            model: "gemini-3-flash-preview",
            contents: history.slice(-2),
            // generationConfig: {
            //     maxOutputTokens: 100, // Stop the model from "thinking" too long
            //     temperature: 0.1,    // Low temperature makes the response faster/more direct
            // },
            config: {
                systemInstruction: `${process.env.SYSTEM_INSTRUCTION}
      
                Context: ${queries}`,
            },
        });
        history.push({
            role: 'model',
            parts: [{ text: response.text }]
        })
        return response.text;
    } catch (error) {
        if (error.status === 429) {
            throw new Error("Quota exceeded! Try again in a few seconds.");
        } else {
            throw new Error("An error occurred: " + error.message);
        }
    }




}

module.exports = exportData;