import React from 'react';
import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import NewIncident from './index';

jest.mock('../../services/api', () => ({
    __esModule: true,
    default: {
        post: jest.fn(),
        get: jest.fn(),
        delete: jest.fn(),
    },
}));

describe('NewIncident page', () => {
    it('renders heading, fields and submit button', () => {
        const { getByText, getByPlaceholderText } = render(
            <MemoryRouter>
                <NewIncident />
            </MemoryRouter>
        );

        expect(getByText('Cadastrar novo caso')).toBeInTheDocument();
        expect(getByPlaceholderText('Título do caso')).toBeInTheDocument();
        expect(getByPlaceholderText('Descrição')).toBeInTheDocument();
        expect(getByPlaceholderText('Valor em reais')).toBeInTheDocument();
        expect(getByText('Cadastrar')).toBeInTheDocument();
    });
});
