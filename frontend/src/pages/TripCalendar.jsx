import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams } from 'react-router-dom';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import interactionPlugin from '@fullcalendar/interaction';

const TripCalendar = () => {
    const { id } = useParams();
    const [events, setEvents] = useState([]);

    useEffect(() => {
        const fetchTrip = async () => {
            const res = await axios.get(`http://localhost:5000/api/trips/${id}`);
            const trip = res.data;
            const tripEvents = trip.stops.map(stop => ({
                title: stop.city,
                start: stop.startDate || trip.startDate,
                end: stop.endDate || trip.endDate,
                backgroundColor: 'var(--primary)',
                borderColor: 'var(--primary)'
            }));
            setEvents(tripEvents);
        };
        fetchTrip();
    }, [id]);

    return (
        <div className="container animate-fade" style={{ padding: '40px 0' }}>
            <div className="glass" style={{ padding: '30px' }}>
                <h2 style={{ marginBottom: '30px' }}>Trip Timeline</h2>
                <div style={{ background: 'white', padding: '20px', borderRadius: '8px', color: 'black' }}>
                    <FullCalendar
                        plugins={[dayGridPlugin, interactionPlugin]}
                        initialView="dayGridMonth"
                        events={events}
                        height="600px"
                    />
                </div>
            </div>
        </div>
    );
};

export default TripCalendar;
