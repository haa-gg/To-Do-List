import React from 'react';

const ToDoCard = ({ title, items, className }) => {
    return (
        <div className={`card ${className}`}>
            <ul>
                <h2>{title}</h2>
                {items.map((item, index) => (
                    <li key={index}>{item}</li>
                ))}
            </ul>
        </div>
    );
};

export default ToDoCard;
