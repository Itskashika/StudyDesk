
import { useNavigate, useParams } from "react-router-dom";
import PDFViewer from "../components/pdf/PDFViewer";
import "./PDFReader.css";

function PDFReader() {
    const { noteId } = useParams();
    const navigate = useNavigate();

    return (
        <div className="pdf-reader-page">
            <header className="pdf-reader-header">
                <button
                    className="pdf-reader-back"
                    onClick={() => navigate("/notes")}
                >
                    <span>←</span> Back to Library
                </button>

                <div className="pdf-reader-heading">
                    <span className="pdf-reader-icon">PDF</span>
                    <div>
                        <h2>Study Reader</h2>
                        <p>Read, highlight and organize your learning</p>
                    </div>
                </div>

                <span className="pdf-reader-status">
                    <span></span> Reading mode
                </span>
            </header>

            <main className="pdf-reader-content">
                <PDFViewer noteId={noteId} />
            </main>
        </div>
    );
}

export default PDFReader;
