import PyPDF2
import docx
from io import BytesIO

def extract_text_from_file(file):
    """Extract text from uploaded file (PDF, DOCX, TXT)"""
    try:
        file_content = file.read()
        file_name = file.name.lower()
        
        if file_name.endswith('.pdf'):
            return extract_pdf_text(BytesIO(file_content))
        elif file_name.endswith('.docx'):
            return extract_docx_text(BytesIO(file_content))
        elif file_name.endswith('.txt'):
            return file_content.decode('utf-8')
        else:
            return "Unsupported file format"
    except Exception as e:
        return f"Error processing file: {str(e)}"

def extract_pdf_text(file_stream):
    """Extract text from PDF file"""
    try:
        reader = PyPDF2.PdfReader(file_stream)
        text = ""
        for page in reader.pages:
            text += page.extract_text() + "\n"
        return text
    except Exception as e:
        return f"Error reading PDF: {str(e)}"

def extract_docx_text(file_stream):
    """Extract text from DOCX file"""
    try:
        doc = docx.Document(file_stream)
        text = ""
        for paragraph in doc.paragraphs:
            text += paragraph.text + "\n"
        return text
    except Exception as e:
        return f"Error reading DOCX: {str(e)}"