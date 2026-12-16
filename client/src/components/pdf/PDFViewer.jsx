
import { useEffect, useRef, useState } from "react";
import { Document, Page } from "react-pdf";
import API from "../../services/api";
import { useAuth } from "../../context/AuthContext";

import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";
import "./PDFViewer.css";

const PDFViewer = ({ noteId }) => {
    const { token } = useAuth();

    const [pdfUrl, setPdfUrl] = useState(null);
    const [numPages, setNumPages] = useState(0);
    const [pageNumber, setPageNumber] = useState(1);
    const [scale, setScale] = useState(1);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [sidebarView, setSidebarView] = useState("edit");

    const [annotations, setAnnotations] = useState([]);
    const [selectedText, setSelectedText] = useState("");
    const [selectedRects, setSelectedRects] = useState([]);
    const [selectedColor, setSelectedColor] = useState("#ffe16b");
    const [comment, setComment] = useState("");
    const [saving, setSaving] = useState(false);
    const [annotationMessage, setAnnotationMessage] = useState("");

    const pageRef = useRef(null);

    // Load PDF
    useEffect(() => {
        let objectUrl = null;
        let cancelled = false;

        const fetchPDF = async () => {
            try {
                setLoading(true);
                setError("");
                setPdfUrl(null);
                setNumPages(0);
                setPageNumber(1);

                const response = await API.get(
                    `/notes/${noteId}/view`,
                    {
                        responseType: "blob",
                        headers: {
                            Authorization: `Bearer ${token}`,
                        },
                    }
                );

                const pdfBlob = new Blob(
                    [response.data],
                    { type: "application/pdf" }
                );

                objectUrl = URL.createObjectURL(pdfBlob);

                if (!cancelled) setPdfUrl(objectUrl);
            } catch (err) {
                console.error("PDF loading error:", err);
                if (!cancelled) {
                    setError("Unable to load PDF. Please try again.");
                }
            } finally {
                if (!cancelled) setLoading(false);
            }
        };

        if (noteId && token) {
            fetchPDF();
        } else {
            setLoading(false);
            setError("PDF ID or authentication token is missing.");
        }

        return () => {
            cancelled = true;
            if (objectUrl) URL.revokeObjectURL(objectUrl);
        };
    }, [noteId, token]);

    // Load saved annotations
    useEffect(() => {
        const fetchAnnotations = async () => {
            try {
                const response = await API.get(
                    `/annotations/note/${noteId}`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`,
                        },
                    }
                );

                setAnnotations(response.data.annotations || []);
            } catch (err) {
                console.error("Annotation loading error:", err);
                setAnnotationMessage("Unable to load saved annotations.");
            }
        };

        if (noteId && token) {
            setAnnotations([]);
            fetchAnnotations();
        }
    }, [noteId, token]);

    const onDocumentLoadSuccess = ({ numPages }) => {
        setNumPages(numPages);
        setPageNumber(1);
    };

    const clearSelection = () => {
        setSelectedText("");
        setSelectedRects([]);
        setComment("");
        window.getSelection()?.removeAllRanges();
    };

    const previousPage = () => {
        setPageNumber((prev) => Math.max(prev - 1, 1));
        clearSelection();
    };

    const nextPage = () => {
        setPageNumber((prev) => Math.min(prev + 1, numPages));
        clearSelection();
    };

    const zoomIn = () => {
        setScale((prev) => Math.min(prev + 0.2, 2));
    };

    const zoomOut = () => {
        setScale((prev) => Math.max(prev - 0.2, 0.6));
    };

    const goToAnnotation = (annotation) => {
        setPageNumber(annotation.pageNumber);
        clearSelection();
    };

    // Capture selected PDF text and its position
    const handleTextSelection = () => {
        if (!pageRef.current) return;

        const selection = window.getSelection();
        const text = selection?.toString().trim();

        if (!text || !selection.rangeCount) return;

        const pageBounds = pageRef.current.getBoundingClientRect();
        const range = selection.getRangeAt(0);

        const rectangles = Array.from(range.getClientRects())
            .map((rect) => {
                const left = Math.max(rect.left, pageBounds.left);
                const top = Math.max(rect.top, pageBounds.top);
                const right = Math.min(rect.right, pageBounds.right);
                const bottom = Math.min(rect.bottom, pageBounds.bottom);

                if (right <= left || bottom <= top) return null;

                return {
                    x: (left - pageBounds.left) / pageBounds.width,
                    y: (top - pageBounds.top) / pageBounds.height,
                    width: (right - left) / pageBounds.width,
                    height: (bottom - top) / pageBounds.height,
                };
            })
            .filter(Boolean);

        if (!rectangles.length) return;

        setSelectedText(text);
        setSelectedRects(rectangles);
        setAnnotationMessage("");
    };

    // Save annotation
    const saveAnnotation = async (type) => {
        if (!selectedRects.length) {
            setAnnotationMessage("Select some text in the PDF first.");
            return;
        }

        if (type === "comment" && !comment.trim()) {
            setAnnotationMessage("Please write a comment first.");
            return;
        }

        try {
            setSaving(true);
            setAnnotationMessage("");

            const annotationData = {
                noteId,
                pageNumber,
                type,
                selectedText,
                color: selectedColor,
                comment: type === "comment" ? comment : "",
                rectangles: selectedRects,
            };

            const response = await API.post(
                "/annotations",
                annotationData,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            const savedAnnotation =
                response.data.annotation || response.data;

            setAnnotations((prev) => [...prev, savedAnnotation]);
            setAnnotationMessage("Annotation saved successfully!");
            clearSelection();
        } catch (err) {
            console.error("Saving annotation error:", err);
            setAnnotationMessage(
                err.response?.data?.message ||
                "Unable to save annotation."
            );
        } finally {
            setSaving(false);
        }
    };

    // Delete annotation
    const deleteAnnotation = async (annotationId) => {
        try {
            await API.delete(`/annotations/${annotationId}`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

            setAnnotations((prev) =>
                prev.filter((item) => item._id !== annotationId)
            );

            setAnnotationMessage("Annotation deleted successfully!");
        } catch (err) {
            console.error("Delete annotation error:", err);
            setAnnotationMessage("Unable to delete annotation.");
        }
    };

    // Undo most recent annotation
    const undoLastAnnotation = async () => {
        if (!annotations.length) return;

        const lastAnnotation = annotations[annotations.length - 1];
        await deleteAnnotation(lastAnnotation._id);
    };

    if (loading) {
        return (
            <div className="pdf-loading-state">
                <div className="pdf-spinner"></div>
                <p>Opening your document...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="pdf-error-state">
                <h3>Unable to open PDF</h3>
                <p>{error}</p>
            </div>
        );
    }

    return (
        <div className="pdf-workspace">

            {/* Compact top toolbar */}
            <div className="pdf-topbar">
                <div className="pdf-topbar-title">
                    <span className="pdf-file-icon">PDF</span>
                    <div>
                        <strong>Study Reader</strong>
                        <small>Focused reading mode</small>
                    </div>
                </div>

                <div className="pdf-topbar-controls">
                    <button
                        onClick={previousPage}
                        disabled={pageNumber <= 1}
                        aria-label="Previous page"
                    >
                        ‹
                    </button>

                    <span className="pdf-page-indicator">
                        <strong>{pageNumber}</strong> / {numPages || "—"}
                    </span>

                    <button
                        onClick={nextPage}
                        disabled={pageNumber >= numPages}
                        aria-label="Next page"
                    >
                        ›
                    </button>

                    <span className="pdf-toolbar-divider"></span>

                    <button
                        onClick={zoomOut}
                        disabled={scale <= 0.6}
                        aria-label="Zoom out"
                    >
                        −
                    </button>

                    <span className="pdf-zoom-value">
                        {Math.round(scale * 100)}%
                    </span>

                    <button
                        onClick={zoomIn}
                        disabled={scale >= 2}
                        aria-label="Zoom in"
                    >
                        +
                    </button>
                </div>
            </div>

            {/* Main reading workspace */}
            <div className="pdf-main-layout">

                {/* Document area */}
                <main className="pdf-reading-area">
                    <div className="pdf-canvas-heading">
                        <span>DOCUMENT PREVIEW</span>
                        <span>Page {pageNumber} of {numPages || "—"}</span>
                    </div>

                    <div className="pdf-canvas">
                        <Document
                            file={pdfUrl}
                            onLoadSuccess={onDocumentLoadSuccess}
                            onLoadError={(error) =>
                                setError("Failed to render PDF: " + error.message)
                            }
                            loading={
                                <p className="pdf-render-message">
                                    Rendering document...
                                </p>
                            }
                        >
                            <div
                                ref={pageRef}
                                onMouseUp={handleTextSelection}
                                className="pdf-page-container"
                            >
                                <Page
                                    pageNumber={pageNumber}
                                    scale={scale}
                                    renderTextLayer={true}
                                    renderAnnotationLayer={true}
                                />

                                {/* Saved annotation overlays */}
                                <div className="pdf-overlay-layer">
                                    {annotations
                                        .filter(
                                            (item) => item.pageNumber === pageNumber
                                        )
                                        .flatMap((item) =>
                                            (item.rectangles || []).map((rect, index) => (
                                                <div
                                                    key={`${item._id}-${index}`}
                                                    title={
                                                        item.type === "comment"
                                                            ? item.comment
                                                            : item.selectedText
                                                    }
                                                    className={`pdf-overlay pdf-overlay-${item.type}`}
                                                    style={{
                                                        left: `${rect.x * 100}%`,
                                                        top: `${rect.y * 100}%`,
                                                        width: `${rect.width * 100}%`,
                                                        height: `${rect.height * 100}%`,
                                                        background:
                                                            item.type === "highlight"
                                                                ? item.color
                                                                : item.type === "comment"
                                                                    ? `${item.color}55`
                                                                    : "transparent",
                                                        borderBottom:
                                                            item.type === "underline"
                                                                ? `2px solid ${item.color}`
                                                                : item.type === "comment"
                                                                    ? `1px solid ${item.color}`
                                                                    : "none",
                                                    }}
                                                />
                                            ))
                                        )}
                                </div>
                            </div>
                        </Document>
                    </div>
                </main>

                {/* Right annotation sidebar */}
               
{/* Right annotation sidebar */}
<aside className="pdf-sidebar">

    {/* Sidebar heading */}
    <div className="pdf-sidebar-heading">
        <div>
            <span className="pdf-sidebar-eyebrow">
                YOUR WORKSPACE
            </span>
            <h3>
                {sidebarView === "edit"
                    ? "Edit annotations"
                    : "Saved annotations"}
            </h3>
        </div>

        <span className="pdf-sidebar-count">
            {annotations.length}
        </span>
    </div>

    {/* Sidebar navigation */}
    <div className="pdf-sidebar-tabs">
        <button
            className={sidebarView === "edit" ? "active" : ""}
            onClick={() => setSidebarView("edit")}
        >
            <span>✎</span>
            Edit operations
        </button>

        <button
            className={sidebarView === "saved" ? "active" : ""}
            onClick={() => setSidebarView("saved")}
        >
            <span>▤</span>
            Saved annotations
            <span className="pdf-tab-count">
                {annotations.length}
            </span>
        </button>
    </div>

    {/* EDIT ANNOTATIONS VIEW */}
    {sidebarView === "edit" && (
        <div className="pdf-edit-view">

            <section className="pdf-tool-section">
                <h4>Annotation tools</h4>

                <p className="pdf-tool-hint">
                    Select text in the document and choose an operation.
                </p>

                <label className="pdf-sidebar-color">
                    <span>Highlight colour</span>

                    <input
                        type="color"
                        value={selectedColor}
                        onChange={(e) =>
                            setSelectedColor(e.target.value)
                        }
                    />
                </label>

                <button
                    className="pdf-side-tool tool-highlight"
                    disabled={!selectedText || saving}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => saveAnnotation("highlight")}
                >
                    <span className="pdf-tool-symbol">▰</span>
                    <span>Highlight text</span>
                </button>

                <button
                    className="pdf-side-tool tool-underline"
                    disabled={!selectedText || saving}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => saveAnnotation("underline")}
                >
                    <span className="pdf-tool-symbol">U</span>
                    <span>Underline text</span>
                </button>

                <div className="pdf-sidebar-comment">
                    <label htmlFor="pdf-comment">
                        Add a comment
                    </label>

                    <textarea
                        id="pdf-comment"
                        value={comment}
                        onChange={(e) =>
                            setComment(e.target.value)
                        }
                        placeholder="Write your thoughts..."
                        rows="4"
                    />

                    <button
                        className="pdf-save-comment"
                        disabled={
                            !selectedText ||
                            !comment.trim() ||
                            saving
                        }
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => saveAnnotation("comment")}
                    >
                        {saving ? "Saving..." : "Save comment"}
                    </button>
                </div>

                <button
                    className="pdf-undo-tool"
                    onClick={undoLastAnnotation}
                    disabled={!annotations.length || saving}
                >
                    ↶ Undo last annotation
                </button>
            </section>

            {/* Selected text */}
            {selectedText && (
                <section className="pdf-selection-preview">
                    <span>SELECTED TEXT</span>
                    <p>{selectedText}</p>
                </section>
            )}

            {/* Messages */}
            {annotationMessage && (
                <p className="pdf-sidebar-message" role="status">
                    {annotationMessage}
                </p>
            )}

            <div className="pdf-edit-tip">
                <span>💡</span>
                Select any text in your PDF to start annotating.
            </div>

        </div>
    )}

    {/* SAVED ANNOTATIONS VIEW */}
    {sidebarView === "saved" && (
        <div className="pdf-saved-view">

            <div className="pdf-saved-view-heading">
                <div>
                    <h4>Your saved marks</h4>
                    <p>All your document annotations in one place.</p>
                </div>
            </div>

            {annotationMessage && (
                <p className="pdf-sidebar-message" role="status">
                    {annotationMessage}
                </p>
            )}

            {annotations.length === 0 ? (
                <div className="pdf-no-marks">
                    <span>✎</span>
                    <strong>Nothing saved yet</strong>
                    <p>
                        Your highlights, underlines and comments
                        will appear here.
                    </p>
                </div>
            ) : (
                <div className="pdf-sidebar-list">

                    {annotations.map((item) => (
                        <div
                            key={item._id}
                            className={`pdf-sidebar-annotation ${
                                item.pageNumber === pageNumber
                                    ? "pdf-sidebar-annotation-active"
                                    : ""
                            }`}
                        >
                            <div
                                className="pdf-annotation-click-area"
                                onClick={() => goToAnnotation(item)}
                                role="button"
                                tabIndex={0}
                                onKeyDown={(e) => {
                                    if (
                                        e.key === "Enter" ||
                                        e.key === " "
                                    ) {
                                        e.preventDefault();
                                        goToAnnotation(item);
                                    }
                                }}
                            >
                                <div className="pdf-sidebar-annotation-top">
                                    <span
                                        className={`pdf-mark-type mark-${item.type}`}
                                    >
                                        {item.type}
                                    </span>

                                    <small>
                                        Page {item.pageNumber}
                                    </small>
                                </div>

                                <p>
                                    {item.type === "comment"
                                        ? item.comment
                                        : item.selectedText}
                                </p>
                            </div>

                            <button
                                className="pdf-mark-delete"
                                onClick={() =>
                                    deleteAnnotation(item._id)
                                }
                            >
                                Delete
                            </button>
                        </div>
                    ))}

                </div>
            )}

            <button
                className="pdf-back-to-edit"
                onClick={() => setSidebarView("edit")}
            >
                ← Back to editing
            </button>

        </div>
    )}

</aside>

            </div>
        </div>
    );
};

export default PDFViewer;
