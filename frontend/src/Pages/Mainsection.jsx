import { useEffect, useState, useCallback } from "react";
import api from "../utils/axiosInstance";

export default function CapsuleMainSection({
    selectedCapsuleId,
    hasCapsules,
    onCreateNewCapsuleSuccess,
}) {

    const [dragActive, setDragActive] = useState(false);
    const [files, setFiles] = useState([]);
    const [capsule, setCapsule] = useState(null);
    const [error, setError] = useState(null);
    const [showCreateForm, setShowCreateForm] = useState(false);
    const [title, setTitle] = useState("");
    const [unlockAt, setUnlockAt] = useState("");
    const [letter, setLetter] = useState("");
    const [image, setImage] = useState(null);
    const [video, setVideo] = useState(null);
    const [audio, setAudio] = useState(null);

    useEffect(() => {
        const fetchCapsule = async () => {
            if (!selectedCapsuleId) return;

            try {
                const token = localStorage.getItem("accessToken");
                const res = await api.get(`http://localhost:8001/auth/capsules/${selectedCapsuleId}/`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setCapsule(res.data);
                setError(null);
            } catch (err) {
                setError("Failed to load capsule");
                setCapsule(null);
            }
        };

        fetchCapsule();
    }, [selectedCapsuleId]);

    const handleCreateCapsule = async () => {
        try {
            const token = localStorage.getItem("accessToken");
            const formData = new FormData();
            formData.append("title", title);
            formData.append("unlock_at", new Date(unlockAt).toISOString());
            formData.append("letter", letter);
            files.forEach((file) => {
                formData.append("files", file);
            });


            console.log({
                title,
                unlock_at: new Date(unlockAt).toISOString(),
                letter,
                image, video, audio
            });

            const res = await api.post(
                "http://localhost:8001/auth/capsules/",
                formData,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        "Content-Type": "multipart/form-data"
                    }
                }
            );

            setShowCreateForm(false);
            setTitle("");
            setUnlockAt("");
            setLetter("");
            setImage(null);
            setVideo(null);
            setAudio(null);
            onCreateNewCapsuleSuccess(res.data);
        } catch (err) {
            if (err.response) {
                console.error("Server response error:", err.response.data);  // <-- shows exact backend validation issue
            } else {
                console.error("Failed to create capsule", err);
            }
        }

    };
    const handleDrop = useCallback((e) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);

        const droppedFiles = Array.from(e.dataTransfer.files);
        setFiles((prev) => [...prev, ...droppedFiles]);
    }, []);

    const handleFileChange = (e) => {
        const selectedFiles = Array.from(e.target.files);
        setFiles((prev) => [...prev, ...selectedFiles]);
    };


    const handleDragOver = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(true);
    };

    const handleDragLeave = () => setDragActive(false);

    const renderCreateForm = () => (
        <div className="rounded-[20px] bg-white shadow-md w-full max-w-xl items-center" style={{ padding: "20px", margin: "10px", paddingRight: "40px" }}>
            <h3 className="text-lg font-semibold items-center flex justify-center" style={{ marginBottom: "5px" }}>Create New Capsule</h3>

            <input
                type="text"
                placeholder="Title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full border rounded-[10px]"
                style={{ padding: "8px", margin: "10px" }}
            />

            <input
                type="datetime-local"
                value={unlockAt}
                onChange={(e) => setUnlockAt(e.target.value)}
                className="w-full border rounded-[10px]"
                style={{ padding: "8px", margin: "10px" }}
            />

            <textarea
                placeholder="Write your letter here..."
                value={letter}
                onChange={(e) => setLetter(e.target.value)}
                className="w-full border rounded-[10px] h-32"
                style={{ padding: "8px", margin: "10px" }}
            />

            <div
                className={`w-full border-2 rounded-xl border-dashed text-center transition-all h-[auto] ${dragActive ? "border-[#B6465F] bg-pink-50" : "border-gray-300"
                    }`}
                style={{ padding: "8px", margin: "10px" }}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
            >
                <p className="text-gray-500" style={{ marginBottom: "20px" }}>Drag & Drop your files here</p>
                <p className="text-sm text-gray-400" style={{ marginBottom: "10px" }}>or click to browse</p>

                <input
                    type="file"
                    multiple
                    onChange={handleFileChange}
                    className="hidden"
                    id="file-upload"
                />
                <label htmlFor="file-upload" className="cursor-pointer inline-block bg-[#B6465F] text-white rounded-md hover:bg-[#a33d54]" style={{ padding: "8px 15px", marginBottom: "10px" }}>
                    Browse Files
                </label>

                {files.length > 0 && (
                    <div className="mt-4 text-left">
                        <p className="font-medium mb-1">Files Selected:</p>
                        <ul className="list-disc list-inside text-sm text-gray-600">
                            {files.map((file, idx) => (
                                <li key={idx}>{file.name}</li>
                            ))}
                        </ul>
                    </div>
                )}
            </div>

            <button
                onClick={handleCreateCapsule}
                className="bg-[#B6465F] text-white rounded-lg hover:bg-[#a33d54]" style={{ padding: "8px 20px", marginLeft: "10px" }}
            >
                Create Capsule
            </button>
        </div>
    );

    if (!selectedCapsuleId && !hasCapsules && !showCreateForm) {
        return (
            <div className="flex-1 flex flex-col items-center justify-center gap-4">
                <p className="text-black text-xl">No capsules found</p>
                <button
                    onClick={() => setShowCreateForm(true)}
                    className="bg-[#B6465F] text-white rounded-md hover:bg-[#a33d54]" style={{ padding: "5px" }}
                >
                    + New Capsule
                </button>
                {showCreateForm && renderCreateForm()}
            </div>
        );
    }

    if (!selectedCapsuleId) {
        return (
            <div className="flex-1 flex flex-col items-center justify-center gap-4">
                {showCreateForm ? (
                    renderCreateForm()
                ) : (
                    <>
                        <p className="text-black text-xl">Select a capsule from the sidebar</p>
                        <p className="text-black text-2xl">Or</p>
                        <button
                            onClick={() => setShowCreateForm(true)}
                            className="bg-[#B6465F] text-white rounded-md hover:bg-[#a33d54]" style={{ padding: "5px" }}
                        >
                            + New Capsule
                        </button>
                    </>
                )}
            </div>
        );
    }

    if (error) return <div className="flex-1 p-4 text-red-600">{error}</div>;
    if (!capsule) return <div className="flex-1 p-4">Loading...</div>;

    return (
        <div className="flex-1 bg-white rounded-2xl shadow-xl overflow-auto border border-[#f3c6ce]" style={{ padding: "25px" }}>
            <div className="flex justify-between items-start flex-wrap gap-2" style={{ marginBottom: "10px" }}>
                <h2 className="text-3xl font-bold text-[#B6465F]">{capsule.title}</h2>

                <div className="text-sm text-gray-600 text-right space-y-1">
                    <p><strong>📅 Created:</strong> {new Date(capsule.created_at).toLocaleString()}</p>
                    <p>
                        <strong>🔓 Unlocks:</strong>{" "}
                        <span className="text-[#A02640] font-medium">
                            {new Date(capsule.unlock_at).toLocaleString()}
                        </span>
                    </p>
                </div>
            </div>

            {capsule.is_locked ? (
                <div className="text-center text-2xl text-gray-400 mt-16">🔒 This capsule is locked</div>
            ) : (
                <div className="flex flex-col md:flex-row gap-6 mt-4">
                    {/* Letter on the Left */}
                    <div className="flex-1 bg-[#b6465e3e] rounded-xl border border-pink-200 shadow-sm" style={{ padding: "10px" }}>
                        <p className="text-base text-gray-800 whitespace-pre-wrap leading-relaxed">
                            {capsule.letter}
                        </p>
                    </div>

                    {/* Media on the Right */}
                    <div className="w-full md:w-[40%] space-y-4">
                        {capsule.files.map((fileObj, index) => {
                            const url = fileObj.file_url || fileObj.file;
                            const ext = url.split(".").pop().toLowerCase();

                            if (["jpg", "jpeg", "png", "webp", "gif"].includes(ext)) {
                                return (
                                    <img
                                        key={index}
                                        src={url}
                                        alt="Capsule Image"
                                        className="w-full rounded-lg shadow-sm border border-gray-200"
                                        style={{ margin: "8px 0px" }}
                                    />
                                );
                            } else if (["mp4", "webm", "mov"].includes(ext)) {
                                return (
                                    <video
                                        key={index}
                                        controls
                                        className="w-full rounded-lg shadow-sm border border-gray-200"
                                        style={{ height: "200px", objectFit: "cover", margin: "8px 0px" }}
                                    >
                                        <source src={url} type={`video/${ext}`} />
                                        Your browser does not support video.
                                    </video>
                                );
                            } else if (["mp3", "wav", "ogg"].includes(ext)) {
                                return (
                                    <audio
                                        key={index}
                                        controls
                                        className="w-full"
                                        style={{ margin: "8px 0px" }}
                                    >
                                        <source src={url} type={`audio/${ext}`} />
                                        Your browser does not support audio.
                                    </audio>
                                );
                            } else {
                                return <p key={index} className="text-sm text-red-600">Unsupported file type: {fileObj.file}</p>;
                            }
                        })}
                    </div>
                </div>
            )}
        </div>
    );
}
