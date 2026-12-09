import React from 'react';
import { API_BASE_URL } from '../config';

const Foot: React.FC<{ home?: boolean }> = ({ home }) => (
  <footer className="px-foot">
    <a href={`${API_BASE_URL}/download/Thesis_B_Anonymous.pdf`}>Slides B (PDF)</a>
    <a href={`${API_BASE_URL}/download/Thesis_C_Anonymous.pdf`}>Slides C (PDF)</a>
    <a href="https://github.com/zyros-dev">github.com/zyros-dev</a>
    {home && <a href="https://zyros.dev/">zyros.dev</a>}
  </footer>
);

export default Foot;
