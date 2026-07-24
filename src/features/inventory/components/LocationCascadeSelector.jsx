import React, { useState, useEffect } from 'react';
import axios from 'axios';

const LocationCascadeSelector = ({
                                     selectedGodownId,
                                     selectedRoomId,
                                     selectedRackId,
                                     onLocationSelect,
                                     onGodownSelect, // ✅ ADDED THIS
                                     onRoomSelect,   // ✅ ADDED THIS
                                     onRackSelect
                                 }) => {
    const [godowns, setGodowns] = useState([]);
    const [rooms, setRooms] = useState([]);
    const [racks, setRacks] = useState([]);

    const [localGodown, setLocalGodown] = useState('');
    const [localRoom, setLocalRoom] = useState('');

    const activeGodownId = selectedGodownId !== undefined ? selectedGodownId : localGodown;
    const activeRoomId = selectedRoomId !== undefined ? selectedRoomId : localRoom;

    // 1. Fetch all Godowns
    useEffect(() => {
        let isMounted = true;
        const fetchGodowns = async () => {
            try {
                const response = await axios.get('http://localhost:5000/api/warehouse/godowns');
                if (isMounted) {
                    const data = response.data.success ? response.data.data : response.data;
                    setGodowns(Array.isArray(data) ? data : []);
                }
            } catch (error) {
                console.error('❌ Failed to load Godowns:', error);
            }
        };
        fetchGodowns();

        return () => { isMounted = false; };
    }, []);

    // 2. Fetch Rooms when activeGodownId changes
    useEffect(() => {
        if (!activeGodownId) return;

        let isMounted = true;
        const fetchRooms = async () => {
            try {
                const response = await axios.get(`http://localhost:5000/api/warehouse/godowns/${activeGodownId}/rooms`);
                if (isMounted) {
                    const data = response.data.success ? response.data.data : response.data;
                    setRooms(Array.isArray(data) ? data : []);
                }
            } catch (error) {
                console.error('❌ Failed to load Rooms:', error);
            }
        };
        fetchRooms();

        return () => {
            isMounted = false;
            setRooms([]);
        };
    }, [activeGodownId]);

    // 3. Fetch Racks when activeRoomId changes
    useEffect(() => {
        if (!activeRoomId) return;

        let isMounted = true;
        const fetchRacks = async () => {
            try {
                const response = await axios.get(`http://localhost:5000/api/warehouse/rooms/${activeRoomId}/racks`);
                if (isMounted) {
                    const data = response.data.success ? response.data.data : response.data;
                    setRacks(Array.isArray(data) ? data : []);
                }
            } catch (error) {
                console.error('❌ Failed to load Racks:', error);
            }
        };
        fetchRacks();

        return () => {
            isMounted = false;
            setRacks([]);
        };
    }, [activeRoomId]);

    // ✅ FIXED Handlers (Made bulletproof)
    const handleGodownChange = (e) => {
        const newGodownId = e.target.value;
        setLocalGodown(newGodownId);
        setLocalRoom('');

        if (typeof onGodownSelect === 'function') {
            onGodownSelect(newGodownId);
        }
        if (typeof onRoomSelect === 'function') {
            onRoomSelect(''); // Clear room on godown change
        }
        if (typeof onRackSelect === 'function') {
            onRackSelect(''); // Clear rack on godown change
        }
        // Fallback for parent components that only use onLocationSelect
        if (typeof onLocationSelect === 'function') {
            onLocationSelect({ godownId: newGodownId, roomId: '', rackId: '' });
        }
    };

    const handleRoomChange = (e) => {
        const newRoomId = e.target.value;
        setLocalRoom(newRoomId);

        if (typeof onRoomSelect === 'function') {
            onRoomSelect(newRoomId);
        }
        if (typeof onRackSelect === 'function') {
            onRackSelect(''); // Clear rack on room change
        }
        if (typeof onLocationSelect === 'function') {
            onLocationSelect({ godownId: activeGodownId, roomId: newRoomId, rackId: '' });
        }
    };

    const handleRackChange = (e) => {
        const val = e.target.value;

        if (typeof onRackSelect === 'function') {
            onRackSelect(val);
        }
        if (typeof onLocationSelect === 'function') {
            onLocationSelect({ godownId: activeGodownId, roomId: activeRoomId, rackId: val });
        }
    };

    return (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-gray-50 p-4 rounded-lg border border-gray-200">
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Select Godown / Warehouse</label>
                <select
                    value={activeGodownId || ''}
                    onChange={handleGodownChange}
                    className="w-full p-2 border border-gray-300 rounded shadow-sm focus:ring-blue-500 focus:border-blue-500 bg-white text-gray-900"
                >
                    <option value="">-- Choose Godown --</option>
                    {godowns.map((g) => (
                        <option key={g.id} value={g.id}>{g.name}</option>
                    ))}
                </select>
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Select Room / Section</label>
                <select
                    value={activeRoomId || ''}
                    onChange={handleRoomChange}
                    disabled={!activeGodownId || rooms.length === 0}
                    className="w-full p-2 border border-gray-300 rounded shadow-sm focus:ring-blue-500 focus:border-blue-500 bg-white text-gray-900 disabled:bg-gray-100 disabled:text-gray-400 disabled:cursor-not-allowed"
                >
                    <option value="">-- Choose Room --</option>
                    {rooms.map((r) => (
                        <option key={r.id} value={r.id}>{r.name}</option>
                    ))}
                </select>
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Select Storage Rack</label>
                <select
                    value={selectedRackId || ''}
                    onChange={handleRackChange}
                    disabled={!activeRoomId || racks.length === 0}
                    className="w-full p-2 border border-gray-300 rounded shadow-sm focus:ring-blue-500 focus:border-blue-500 bg-white text-gray-900 disabled:bg-gray-100 disabled:text-gray-400 disabled:cursor-not-allowed"
                >
                    <option value="">-- Choose Rack --</option>
                    {racks.map((rk) => (
                        <option key={rk.id} value={rk.id}>{rk.name}</option>
                    ))}
                </select>
            </div>
        </div>
    );
};

export default LocationCascadeSelector;