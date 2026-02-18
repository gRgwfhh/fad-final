import React, { useEffect, useState } from 'react';

export default function RealTimeDashboard() {
    const [orders, setOrders] = useState([]);

    useEffect(() => {
        // Listen on the 'orders' channel
        const channel = window.Echo.channel('orders')
            .listen('OrderPlaced', (event) => {
                console.log('New Order Received!', event);
                // Update your state with the new data from the event
                setOrders((prevOrders) => [event.order, ...prevOrders]);
            });

        // Cleanup: Stop listening when the component is destroyed
        return () => {
            channel.stopListening('OrderPlaced');
        };
    }, []);

    return (
        <div>
            <h1>Real-Time Orders</h1>
            <ul>
                {orders.map((order, index) => (
                    <li key={index}>{order.customer_name}: ${order.total}</li>
                ))}
            </ul>
        </div>
    );
}
