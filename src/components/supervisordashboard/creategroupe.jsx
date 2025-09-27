import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useDrag, useDrop, DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';

// ----------------------
// 1. Draggable Student Component
// ----------------------
const DraggableStudent = ({ student }) => {
    // ✅ التحقق من أن الكائن `student` صالح قبل استخدامه
    if (!student || !student._id) {
        return <div style={styles.errorItem}>طالب غير صالح</div>;
    }

    const [{ isDragging }, drag] = useDrag(() => ({
        type: 'student',
        item: { id: student._id, fullName: student.fullName },
        collect: (monitor) => ({
            isDragging: monitor.isDragging(),
        }),
    }));

    return (
        <div
            ref={drag}
            style={{
                ...styles.studentItem,
                opacity: isDragging ? 0.5 : 1,
                cursor: 'move',
            }}
        >
            {student.fullName}
        </div>
    );
};

// ----------------------
// 2. Droppable Group Component
// ----------------------
const DroppableGroup = ({ group, onDropStudent }) => {
    const [{ isOver }, drop] = useDrop(() => ({
        accept: 'student',
        drop: (item) => {
            if (item && item.id) {
                onDropStudent(item.id, group._id);
            }
        },
        collect: (monitor) => ({
            isOver: monitor.isOver(),
        }),
    }));

    return (
        <div
            ref={drop}
            style={{
                ...styles.groupCard,
                backgroundColor: isOver ? '#d4edda' : '#fff',
            }}
        >
            <h3 style={styles.groupTitle}>{group.name}</h3>
            <p style={styles.groupCount}>{group.students.length} طالب</p>
            <p style={styles.assistantName}>مساعد: {group.assistant.name}</p>
            <ul style={styles.groupStudentList}>
                {group.students.map((student) => (
                    <li key={student._id}>
                        <DraggableStudent student={student} />
                    </li>
                ))}
            </ul>
        </div>
    );
};

// ----------------------
// 3. Main Component
// ----------------------
const GroupManager = () => {
    const [assistants, setAssistants] = useState([]);
    const [groups, setGroups] = useState([]);
    const [unassignedStudents, setUnassignedStudents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [newGroupName, setNewGroupName] = useState('');
    const [selectedAssistant, setSelectedAssistant] = useState('');
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const token = localStorage.getItem('access_token');
    const API_URL = 'http://localhost:3000/supervisor';

    const fetchData = async () => {
        try {
            const [assistantsRes, groupsRes, unassignedStudentsRes] = await Promise.all([
                axios.get(`${API_URL}/get_supervisor_assistants`, {
                    headers: { access_token: token },
                }),
                axios.get(`${API_URL}/get_supervisor_groups`, {
                    headers: { access_token: token },
                }),
                axios.get(`${API_URL}/get_unassigned_students`, {
                    headers: { access_token: token },
                })
            ]);

            setAssistants(assistantsRes.data.assistants || []);
            setGroups(groupsRes.data.groups || []);
            
            const processedUnassignedStudents = (unassignedStudentsRes.data.students || []).map(student => ({
                _id: student._id,
                fullName: student.fullName || 'طالب غير معروف'
            }));
            
            setUnassignedStudents(processedUnassignedStudents);
        } catch (err) {
            console.error('Failed to fetch data:', err);
            setError(err.response?.data?.message || 'فشل في تحميل البيانات.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, [token]);

    const handleCreateGroup = async (e) => {
        e.preventDefault();
        if (!newGroupName || !selectedAssistant) {
            setError('يرجى إدخال اسم المجموعة واختيار مساعد.');
            return;
        }

        try {
            await axios.post(
                `${API_URL}/create_group`,
                {
                    name: newGroupName,
                    assistantId: selectedAssistant,
                },
                {
                    headers: { access_token: token },
                }
            );

            await fetchData();
            setNewGroupName('');
            setSelectedAssistant('');
            setError('');
            setSuccess('تم إنشاء المجموعة بنجاح');
            
            setTimeout(() => setSuccess(''), 3000);
        } catch (err) {
            console.error('Failed to create group:', err);
            setError(err.response?.data?.message || 'فشل في إنشاء المجموعة.');
            setSuccess('');
        }
    };

    const handleDropStudent = async (studentId, newGroupId) => {
        console.log('Dropping student:', studentId, 'to group:', newGroupId);
        
        if (!studentId) {
            setError('معرف الطالب غير صالح');
            return;
        }

        if (!newGroupId) {
            setError('معرف المجموعة غير صالح');
            return;
        }

        try {
            const isUnassigned = unassignedStudents.some(s => s && s._id === studentId);
            
            if (isUnassigned) {
                const newGroup = groups.find(g => g && g._id === newGroupId);
                if (!newGroup || !newGroup.assistant) {
                    setError('المجموعة المختارة غير صالحة أو لا تحتوي على مساعد.');
                    return;
                }
                
                const newAssistantId = newGroup.assistant._id;

                await axios.post(
                    `${API_URL}/add_student_toAssistant`,
                    { studentId, groupId: newGroupId, assistantId: newAssistantId },
                    { headers: { access_token: token } }
                );
                
                setSuccess('تم إضافة الطالب إلى المجموعة بنجاح');
                setError('');
            }
            else {
                const oldGroup = groups.find(g => g && g.students && g.students.some(s => s && s._id === studentId));
                
                if (!oldGroup) {
                    setError('لا يمكن العثور على المجموعة الأصلية للطالب.');
                    return;
                }
                
                const oldGroupId = oldGroup._id;
                
                if (oldGroupId === newGroupId) {
                    setSuccess('الطالب موجود بالفعل في هذه المجموعة');
                    setError('');
                    return;
                }
                
                await axios.post(
                    `${API_URL}/transfer_student`,
                    { studentId, oldGroupId, newGroupId },
                    { headers: { access_token: token } }
                );
                
                setSuccess('تم نقل الطالب بين المجموعات بنجاح');
                setError('');
            }

            await fetchData();
            
            setTimeout(() => setSuccess(''), 3000);

        } catch (err) {
            console.error('Failed to handle student drop:', err);
            
            if (err.response?.data?.code) {
                const errorCode = err.response.data.code;
                const errorMessages = {
                    'MISSING_STUDENT_ID': 'معرف الطالب مطلوب',
                    'MISSING_OLD_GROUP_ID': 'يبدو أن الطالب غير معين لأي مجموعة. استخدم إضافة طالب بدلاً من النقل',
                    'MISSING_NEW_GROUP_ID': 'المجموعة الجديدة مطلوبة',
                    'SAME_GROUP_TRANSFER': 'لا يمكن نقل الطالب إلى نفس المجموعة',
                    'STUDENT_NOT_FOUND': 'الطالب غير موجود في النظام',
                    'OLD_GROUP_NOT_FOUND': 'المجموعة الأصلية غير موجودة',
                    'STUDENT_NOT_IN_OLD_GROUP': 'الطالب غير موجود في المجموعة الأصلية',
                    'NEW_GROUP_NOT_FOUND': 'المجموعة الجديدة غير موجودة',
                    'NEW_GROUP_FULL': 'المجموعة الجديدة ممتلئة بالفعل (الحد الأقصى 50 طالب)',
                    'INVALID_ID_FORMAT': 'معرف غير صالح'
                };
                
                setError(errorMessages[errorCode] || err.response.data.message || 'فشل في نقل الطالب.');
            } else {
                setError(err.response?.data?.message || 'فشل في عملية النقل.');
            }
            
            setSuccess('');
        }
    };

    if (loading) return <div style={styles.loading}>جاري التحميل...</div>;

    return (
        <DndProvider backend={HTML5Backend}>
            <div style={styles.container}>
                <h1 style={styles.title}>إدارة المجموعات والطلاب</h1>

                {error && <div style={styles.error}>{error}</div>}
                {success && <div style={styles.success}>{success}</div>}

                <div style={styles.creationSection}>
                    <h2 style={styles.subtitle}>إنشاء مجموعة جديدة</h2>
                    <form onSubmit={handleCreateGroup} style={styles.form}>
                        <input
                            type="text"
                            value={newGroupName}
                            onChange={(e) => setNewGroupName(e.target.value)}
                            placeholder="اسم المجموعة"
                            style={styles.input}
                        />
                        <select
                            value={selectedAssistant}
                            onChange={(e) => setSelectedAssistant(e.target.value)}
                            style={styles.select}
                        >
                            <option value="">اختر مساعدًا</option>
                            {assistants.map((assistant) => (
                                <option key={assistant._id} value={assistant._id}>
                                    {assistant.user?.name || 'مساعد غير معروف'}
                                </option>
                            ))}
                        </select>
                        <button type="submit" style={styles.button}>
                            إنشاء
                        </button>
                    </form>
                </div>

                <div style={styles.dndContainer}>
                    {/* Unassigned Students Column */}
                    <div style={styles.column}>
                        <h2 style={styles.columnTitle}>الطلاب غير المخصصين</h2>
                        <div style={styles.studentList}>
                            {unassignedStudents.length > 0 ? (
                                unassignedStudents.map((student) => (
                                    <DraggableStudent key={student._id} student={student} />
                                ))
                            ) : (
                                <p style={styles.noData}>لا يوجد طلاب غير مخصصين.</p>
                            )}
                        </div>
                    </div>

                    {/* Groups Column */}
                    <div style={styles.column}>
                        <h2 style={styles.columnTitle}>المجموعات المتاحة</h2>
                        <div style={styles.groupList}>
                            {groups.length > 0 ? (
                                groups.map((group) => (
                                    <DroppableGroup
                                        key={group._id}
                                        group={group}
                                        onDropStudent={handleDropStudent}
                                    />
                                ))
                            ) : (
                                <p style={styles.noData}>لا يوجد مجموعات حاليًا.</p>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </DndProvider>
    );
};

const styles = {
    container: {  
        fontFamily: 'Arial, sans-serif',  
        padding: '20px',  
        direction: 'rtl',  
        textAlign: 'right',
        maxWidth: '1400px',
        margin: '0 auto'
    },
    title: {  
        textAlign: 'center',  
        color: '#333',
        marginBottom: '30px'
    },
    creationSection: {  
        marginBottom: '30px',  
        padding: '20px',  
        border: '1px solid #ddd',  
        borderRadius: '8px',
        backgroundColor: '#f9f9f9'
    },
    subtitle: {  
        borderBottom: '2px solid #eee',  
        paddingBottom: '10px',
        marginTop: '0'
    },
    form: {  
        display: 'flex',  
        gap: '10px',  
        marginTop: '15px',
        flexWrap: 'wrap'
    },
    input: {  
        flexGrow: '1',  
        padding: '10px',  
        borderRadius: '4px',  
        border: '1px solid #ccc',
        minWidth: '200px'
    },
    select: {  
        padding: '10px',  
        borderRadius: '4px',  
        border: '1px solid #ccc',
        minWidth: '200px'
    },
    button: {  
        padding: '10px 20px',  
        backgroundColor: '#007bff',  
        color: '#fff',  
        border: 'none',  
        borderRadius: '4px',  
        cursor: 'pointer',
        transition: 'background-color 0.3s',
        ':hover': {
            backgroundColor: '#0056b3'
        }
    },
    dndContainer: {  
        display: 'flex',  
        gap: '20px',  
        flexWrap: 'wrap'  
    },
    column: {  
        flex: '1',  
        minWidth: '300px',  
        padding: '15px',  
        backgroundColor: '#f4f4f4',  
        borderRadius: '8px',  
        border: '1px dashed #ccc'  
    },
    columnTitle: {  
        textAlign: 'center',  
        color: '#555',
        marginTop: '0'
    },
    studentList: {  
        marginTop: '15px',
        minHeight: '100px',
        maxHeight: '400px',
        overflowY: 'auto'
    },
    studentItem: {  
        padding: '10px',  
        marginBottom: '8px',  
        backgroundColor: '#f0f0f0',  
        borderRadius: '4px',  
        border: '1px solid #ddd',
        transition: 'background-color 0.2s',
        ':hover': {
            backgroundColor: '#e0e0e0'
        }
    },
    errorItem: {
        padding: '10px',  
        marginBottom: '8px',  
        backgroundColor: '#f8d7da',  
        color: '#721c24',
        borderRadius: '4px',  
        border: '1px solid #f5c6cb'
    },
    groupList: {  
        marginTop: '15px',
        maxHeight: '600px',
        overflowY: 'auto'
    },
    groupCard: {  
        padding: '15px',  
        marginBottom: '15px',  
        borderRadius: '8px',  
        boxShadow: '0 2px 5px rgba(0,0,0,0.1)',
        transition: 'transform 0.2s',
        ':hover': {
            transform: 'translateY(-2px)'
        }
    },
    groupTitle: {  
        margin: '0 0 5px 0',
        color: '#333'
    },
    groupCount: {  
        fontSize: '0.9em',  
        color: '#777',
        margin: '0 0 10px 0'
    },
    groupStudentList: {  
        listStyleType: 'none',  
        padding: '0',  
        marginTop: '10px'  
    },
    noData: {  
        textAlign: 'center',  
        color: '#888',
        fontStyle: 'italic'
    },
    loading: {  
        textAlign: 'center',  
        padding: '50px',
        fontSize: '18px'
    },
    error: {  
        color: '#721c24',  
        textAlign: 'center',  
        padding: '15px',  
        border: '1px solid #f5c6cb',  
        borderRadius: '4px',
        backgroundColor: '#f8d7da',
        marginBottom: '20px'
    },
    success: {
        color: '#155724',
        textAlign: 'center',
        padding: '15px',
        border: '1px solid #c3e6cb',
        borderRadius: '4px',
        backgroundColor: '#d4edda',
        marginBottom: '20px'
    }
};

export default GroupManager;