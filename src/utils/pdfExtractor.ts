import * as pdfjsLib from 'pdfjs-dist';

// Configure PDF.js worker using Vite's asset handling
pdfjsLib.GlobalWorkerOptions.workerSrc = new URL('pdfjs-dist/build/pdf.worker.min.js', import.meta.url).toString();

export async function extractTextFromPDF(file: File): Promise<string> {
  try {
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({
      data: arrayBuffer,
      cMapUrl: new URL('pdfjs-dist/cmaps/', import.meta.url).toString(),
      cMapPacked: true,
    }).promise;
    
    let fullText = '';
    const totalPages = pdf.numPages;
    
    // Limit to first 50 pages to prevent memory issues
    const maxPages = Math.min(totalPages, 50);
    
    for (let i = 1; i <= maxPages; i++) {
      try {
        const page = await pdf.getPage(i);
        const textContent = await page.getTextContent();
        
        const pageText = textContent.items
          .map((item: any) => {
            if ('str' in item) {
              return item.str;
            }
            return '';
          })
          .join(' ');
        
        fullText += pageText + '\n\n';
        
        // Clean up page resources
        page.cleanup();
      } catch (pageError) {
        console.warn(`Error processing page ${i}:`, pageError);
        // Continue with other pages
      }
    }
    
    if (totalPages > 50) {
      fullText += `\n\n[Note: Only the first 50 pages were processed. Total pages: ${totalPages}]`;
    }
    
    // Clean up the extracted text
    const cleanedText = fullText
      .replace(/\s+/g, ' ') // Replace multiple spaces with single space
      .replace(/\n\s*\n/g, '\n\n') // Clean up line breaks
      .trim();
    
    if (!cleanedText || cleanedText.length < 100) {
      throw new Error('The PDF appears to contain no readable text or the text is too short to analyze. Please ensure the PDF contains selectable text (not just images).');
    }
    
    return cleanedText;
      
  } catch (error) {
    console.error('PDF extraction error:', error);
    
    if (error instanceof Error) {
      if (error.message.includes('Invalid PDF')) {
        throw new Error('The uploaded file is not a valid PDF document.');
      }
      if (error.message.includes('password')) {
        throw new Error('This PDF is password protected. Please upload an unprotected PDF.');
      }
      if (error.message.includes('readable text')) {
        throw error; // Re-throw our custom error message
      }
    }
    
    throw new Error('Failed to extract text from PDF. The file may be corrupted, password-protected, or contain only images. Please try a different PDF or copy the text manually.');
  }
}

export function validatePDFFile(file: File): { isValid: boolean; error?: string } {
  // Check file type
  if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
    return { isValid: false, error: 'Please select a PDF file.' };
  }
  
  // Check file size (10MB limit)
  const maxSize = 10 * 1024 * 1024; // 10MB in bytes
  if (file.size > maxSize) {
    return { isValid: false, error: 'File size must be less than 10MB.' };
  }
  
  // Check if file is empty
  if (file.size === 0) {
    return { isValid: false, error: 'The selected file appears to be empty.' };
  }
  
  // Check minimum file size (PDFs are typically at least a few KB)
  if (file.size < 1024) {
    return { isValid: false, error: 'The file appears to be too small to be a valid PDF.' };
  }
  
  return { isValid: true };
}