import React, { useState, useEffect, useCallback, useRef } from 'react';
import FullCalendar from '@fullcalendar/react';
import resourceTimeGridPlugin from '@fullcalendar/resource-timegrid';
import interactionPlugin from '@fullcalendar/interaction';

// --- UTILITY FUNCTIONS ---

// 1. Resource Generator (15 Patients as Columns)
const generateResources = () => {
    return Array.from({ length: 15 }, (_, i) => ({
        id: `p${i + 1}`,
        title: `Patient ${i + 1}`,
    }));
};

// 2. Data Persistence (using localStorage for a React-only solution)
const loadEvents = () => {
    const storedEvents = localStorage.getItem('scheduleEvents');
    return storedEvents ? JSON.parse(storedEvents) : [];
};

const saveEvents = (events) => {
    localStorage.setItem('scheduleEvents', JSON.stringify(events));
};

// --- MAIN COMPONENT ---

const Planner = () => {
    const [events, setEvents] = useState([]);
    const resources = generateResources();
    const calendarRef = useRef(null); // Reference for API calls like printing

    // Load events from local storage on initial mount
    useEffect(() => {
        setEvents(loadEvents());
    }, []);

    // --- FULLCALENDAR HANDLERS (CRUD) ---

    // Handler for creating a new event via time slot selection
    const handleDateSelect = (selectInfo) => {
        // --- 1. Two-Layer Data Entry Simulation ---
        // In a real app, this opens a modal/form for title and professional entry
        let title = prompt('Please enter a new title for your appointment:');
        
        // The second layer data (Professional/Staff member)
        let professionalName = prompt('Please enter the name of the assigned Professional:'); 
        
        let calendarApi = selectInfo.view.calendar;
        calendarApi.unselect(); // clear date selection

        if (title && professionalName) {
            const newEvent = {
                id: String(new Date().getTime()), // Unique ID for event
                title,
                start: selectInfo.startStr,
                end: selectInfo.endStr,
                resourceId: selectInfo.resource.id, // Patient Column ID
                extendedProps: { 
                    professionalName: professionalName, // Stored Staff Name (2nd Layer)
                    treatment: 'Initial Assessment' // Example of another custom field
                }
            };
            
            // Add to calendar, state, and local storage
            setEvents((prevEvents) => {
                const updatedEvents = [...prevEvents, newEvent];
                saveEvents(updatedEvents);
                return updatedEvents;
            });
        }
    };

    // Handler for moving or resizing an existing event
    const handleEventChange = (changeInfo) => {
        // The event object is updated by FullCalendar, we just need to persist it
        const changedEvent = changeInfo.event;
        
        setEvents((prevEvents) => {
            const updatedEvents = prevEvents.map(evt => 
                evt.id === changedEvent.id ? changedEvent : evt
            );
            saveEvents(updatedEvents);
            return updatedEvents;
        });
    };

    // Handler for editing/deleting an event via click
    const handleEventClick = (clickInfo) => {
        // --- Simulate Edit/Delete Modal ---
        const eventTitle = clickInfo.event.title;
        const eventStaff = clickInfo.event.extendedProps.professionalName;

        if (window.confirm(`Edit/Delete Appointment:\nTitle: ${eventTitle}\nStaff: ${eventStaff}\n\nDo you want to delete this appointment?`)) {
            clickInfo.event.remove(); // Remove from calendar DOM
            
            setEvents((prevEvents) => {
                const updatedEvents = prevEvents.filter(evt => evt.id !== clickInfo.event.id);
                saveEvents(updatedEvents);
                return updatedEvents;
            });
        }
    };

    // --- CUSTOM RENDERING (Staff Label) ---

    // Custom content to show the staff member (2nd layer)
    const renderEventContent = (eventInfo) => {
        return (
            <div style={{ padding: '2px' }}>
                <div style={{ fontWeight: 'bold' }}>{eventInfo.event.title}</div>
                {/* Accessing the extended property */}
                <div style={{ fontSize: '0.7em', color: '#333' }}>
                    Staff: **{eventInfo.event.extendedProps.professionalName}**
                </div>
            </div>
        );
    };
    
    // --- PRINT FUNCTIONALITY ---
    
    const handlePrint = () => {
        // The core requirement is the browser's print function
        window.print();
        
        // Note: For advanced print formatting (like forcing A4 landscape), 
        // the required CSS is implemented in Planner.css (Step 7).
    };


    // --- CALENDAR RENDER ---
    
    return (
        <div className="planner-container">
            <div className="planner-header">
                <h2>📅 Schedule Planner</h2>
                <button className="print-button" onClick={handlePrint}>
                    🖨️ Print Day View (A4)
                </button>
            </div>

            <FullCalendar
                ref={calendarRef}
                plugins={[resourceTimeGridPlugin, interactionPlugin]}
                
                // --- VIEW & TIME CONFIGURATION ---
                initialView="resourceTimeGridDay" // Required view for vertical resources
                slotDuration={'00:30:00'}           // 30-minute intervals
                slotMinTime={'08:00:00'}            // Start time
                slotMaxTime={'18:00:00'}            // End time
                
                // Allows selection (for creation) and drag/drop (for move/resize)
                editable={true}
                selectable={true}
                eventDurationEditable={true}
                eventStartEditable={true}

                // --- DATA ---
                resources={resources}       // 15 Patient Columns
                events={events}             // Appointments from state/localStorage
                
                // --- HANDLERS ---
                select={handleDateSelect}
                eventChange={handleEventChange}
                eventClick={handleEventClick}
                
                // --- CUSTOM RENDERING ---
                eventContent={renderEventContent}
                
                // --- NAVIGATION / UI ---
                headerToolbar={{
                    left: 'prev,next today',
                    center: 'title',
                    // The initial requirement mentioned 7 days ahead, which is 
                    // better handled by resourceTimeGridDay view's next/prev buttons
                    right: '' // Keep minimal UI by removing other view options
                }}
            />
        </div>
    );
};

export default Planner;