export default function CapsuleSidebar({
    capsules,
    selectedCapsuleId,
    onCapsuleSelect,
    onDashboardClick,
    onLogout,
    onDelete
}) {
    const handleSelect = (id) => {
        onCapsuleSelect(id);
    };
    const handleDelete = (capsuleId) => {
        const confirmed = window.confirm("Are you sure you want to delete this capsule?");
        if (confirmed) {
            onDelete(capsuleId);
        }
    };

    return (
        <div className="w-64 bg-[#F8F9FA] border-r flex flex-col justify-between h-screen p-4 overflow-y-auto">
            <div>
                <h2 className="bg-[#B6465F] text-white font-semibold"
                    style={{ padding: "10px", borderRadius: "0px 0px 10px 10px", marginBottom: "10px" }}>
                    📦 Your Time Capsules
                </h2>

                {capsules.map((capsule) => (
                    <li
                        key={capsule.id}
                        className="cursor-pointer hover:bg-pink-100 flex items-center justify-between px-3 py-2"
                    >
                        <span onClick={() => onCapsuleSelect(capsule.id)} className="flex-1">
                            {capsule.title}
                        </span>
                        <span className="ml-2">
                            {capsule.is_locked ? "🔒" : "🔓"}
                        </span>
                        <button
                            onClick={() => handleDelete(capsule.id)}
                            className="ml-2 text-red-500 hover:text-red-700"
                            title="Delete capsule"
                        >
                            🗑️
                        </button>
                    </li>
                ))}
            </div>

            {/* Bottom section: Dashboard + Logout */}
            <div className="flex flex-col">
                <button
                    onClick={onDashboardClick}
                    className="bg-[#B6465F] text-white hover:bg-[#EBD4CB] hover:text-black font-semibold"
                    style={{ padding: "10px", marginTop: "auto" }}                >
                    🏠 Dashboard
                </button>

                <button
                    onClick={onLogout}
                    className="bg-black text-white hover:bg-[#890620] font-semibold"
                    style={{ padding: "10px" }}
                >
                    Logout
                </button>
            </div>
        </div >
    );
}
