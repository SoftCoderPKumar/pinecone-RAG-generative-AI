
const { readAndParsePdfFiles, splitDocuments } = require("../../util/index");
const { embedderInstance, vectorStoreInstance, uploadToVectorStore, generativeAiInstance, transformQuery, chattingWithAI } = require("../../util/ai");
const { json } = require("body-parser");

const exportData = {};
let chunkedDocs = []

exportData.chatBotPost = async (req, res) => {
    let response = {
        status: false,
        msg: "Something went wrong.",
        res: null,
    };
    try {
        const { question } = req.body;
        if (!question) {
            response.msg = "Question is required";
            res.status(400).json(response);
            return;
        }
        // 1. Initialize the embedder
        const embedder = await embedderInstance();


        // 2. Initialize the generative AI model
        const ai = await generativeAiInstance();
        // 3. Transform the user query to be more effective for retrieval
        const queries = await transformQuery(question, ai);

        // 4.  Convert the user query into embedding(vector)
        const queryVector = await embedder.embedQuery(queries);
        // 5. initialize the vector store
        const vectorStore = await vectorStoreInstance();
        // 6. Search for relevant documents in the vector store using the query vector
        const searchResults = await vectorStore.query({ topK: 2, vector: queryVector, includeMetadata: true, });
        // 7. Extract the relevant context from the search results and generate a response using the language model
        const context = searchResults.matches
            .map(match => match.metadata.text)
            .join("\n\n---\n\n");

        // 8. Generate the final response using the context and the original question
        const finalResponse = await chattingWithAI(context, ai);

        response.status = true;
        response.msg = "Response generated successfully.";
        response.res = finalResponse;
    } catch (error) {
        response.msg = error?.message || error;
        res.status(500).json(response);
    }
    res.status(200).json(response);
}

exportData.localDbChatBot = async (req, res) => {
    let response = {
        status: false,
        msg: "Something went wrong.",
        res: null,
    };
    res.status(200).json(response);
}

exportData.embeddingVector = async (req, res) => {
    let response = {
        status: false,
        msg: "Something went wrong.",
        res: null,
    };
    try {
        const { from, to } = req.body;
        if (
            from === undefined ||
            from === null ||
            from < 0 ||
            to === undefined ||
            to === null ||
            to < 0 ||
            from > to
        ) {
            response.msg = "Both 'from' and 'to' fields are required and must be valid integers.";
            res.status(400).json(response);
            return;
        }

        if (chunkedDocs.length === 0) {
            //  1. Read and parse PDF files to get their content as documents
            const rawDocs = await readAndParsePdfFiles(process.env.PDF_FOLDER_NAME);

            // 2. Initialize the splitter
            chunkedDocs =
                await splitDocuments(rawDocs);
        }
        // 3. Initialize the embedder
        const embedder = await embedderInstance();
        // 4. initialize the vector store
        const vectorStore = await vectorStoreInstance();

        // 5. Upload the chunked documents to the vector store
        const res = await uploadToVectorStore(chunkedDocs.slice(from, to), embedder, vectorStore);

        response.status = true;
        response.msg = "Data Stored successfully in vector database.";
        response.res = chunkedDocs;
        res.status(201).json(response);
    } catch (error) {
        response.msg = error?.message || error;
        res.status(500).json(response);
    }
}


module.exports = exportData;