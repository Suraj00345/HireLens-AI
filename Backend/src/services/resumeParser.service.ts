import fs from "fs/promises";
import { PDFParse } from "pdf-parse";

const extractResumeText = async (filePath: string): Promise<string> => {
  let parser: PDFParse | null = null;

  try {
    const fileBuffer = await fs.readFile(filePath);
    parser = new PDFParse({ data: fileBuffer });

    const pdfData = await parser.getText();
    const resumeText = pdfData.text.trim();

    if (!resumeText) {
      throw new Error("No readable text found in the PDF");
    }

    return resumeText;
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    throw new Error(`Failed to extract resume text: ${message}`);
  } finally {
    if (parser) {
      await parser.destroy();
    }
    await fs.unlink(filePath).catch(() => {});
  }
};

export default extractResumeText;
