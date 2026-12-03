import React, { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import BreedViewer from './components/BreedViewer';

const App = () => {
    const [pet, setPet] = useState(null);

    useEffect(() => {
        const handleOpen = (e) => {
            setPet(e.detail);
        };
        const handleClose = () => {
            setPet(null);
        };

        window.addEventListener('OpenBreedViewer', handleOpen);
        window.addEventListener('CloseBreedViewer', handleClose);

        return () => {
            window.removeEventListener('OpenBreedViewer', handleOpen);
            window.removeEventListener('CloseBreedViewer', handleClose);
        };
    }, []);

    if (!pet) return null;

    return <BreedViewer pet={pet} />;
};

const container = document.getElementById('react-3d-root');
if (container) {
    const root = createRoot(container);
    root.render(<App />);
}
