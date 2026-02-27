
const { readdir, readFile } = require("fs/promises");
const { PDFParse } = require("pdf-parse");
const { Document } = require("@langchain/core/documents");
const { splitterInstance } = require("./ai");
const path = require("path");
const exportData = {};

exportData.readAndParsePdfFiles = async (folderName) => {
    // get all files form dir
    const projectDir = process.cwd();
    const dirPath = path.resolve(projectDir, `public/${folderName}`);
    const files = await readdir(dirPath);
    const pdfPromises = files
        .filter((file) => path.extname(file).toLowerCase() === ".pdf")
        .map(async (file, i) => {
            const fullPath = path.join(dirPath, file);
            const dataBuffer = await readFile(fullPath); // Read file as a buffer
            const data = new PDFParse({ data: dataBuffer }); // Parse the PDF data

            return new Document({
                pageContent: await exportData.cleanPdfText((await data.getText()).text), // Extract and clean the text content
                metadata: {
                    source: file,
                    createdAt: new Date().toISOString(),
                },
                id: `${i + 1}`,
            });
        });
    return await Promise.all(pdfPromises);
};

exportData.cleanPdfText = async (rawText) => {
    return rawText
        .replace(/\n\s*\n/g, "\n\n") // Normalize double newlines
        .replace(/(\w)-\s+(\w)/g, "$1$2") // Fix words split by hyphens (envi- ronment -> environment)
        .replace(/[^\x20-\x7E\n]/g, "") // Remove non-printable/weird ASCII symbols
        .replace(/Page \d+ of \d+/g, "") // Remove common footer patterns
        .replace(/-+ \d+ of \d+ -+/g, "") // Remove common footer patterns
        .replace(/\n{3,}/g, "\n\n") // Collapse multiple newlines into a maximum of two
        .trim();
}

exportData.splitDocuments = async (
    documents
) => {
    const splitter = await splitterInstance({
        chunkSize: 1000,
        chunkOverlap: 200,
    });
    const splitDocs = await splitter.splitDocuments(documents);
    const documentsArr = [];
    for (let i = 0; i < splitDocs.length; i++) {
        documentsArr.push(
            await exportData.updateMetadataOfDocument(
                splitDocs[i].pageContent,
                splitDocs[i].metadata,
                i + 1,
            ),
        );
    }
    return documentsArr;
};

exportData.updateMetadataOfDocument = async (
    pageContent,
    metadata,
    id,
) => {
    return new Document({
        pageContent,
        metadata: { source: metadata.source, createdAt: metadata.createdAt },
        id: `${id}`,
    });
};



module.exports = exportData;