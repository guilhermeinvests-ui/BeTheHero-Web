import React from 'react';
import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Register from './index';

jest.mock('../../services/api', () => ({
    __esModule: true,
    default: {
        post: jest.fn(),
        get: jest.fn(),
        delete: jest.fn(),
    },
}));

describe('Register page', () => {
    it('renders heading, description, all fields and submit button', () => {
        const { getByText, getByPlaceholderText } = render(
            <MemoryRouter>
                <Register />
            </MemoryRouter>
        );

        expect(getByText('Cadastro')).toBeInTheDocument();
        expect(
            getByText(/Faça seu cadastro, entre na plataforma/)
        ).toBeInTheDocument();
        expect(getByPlaceholderText('Nome da ONG')).toBeInTheDocument();
        expect(getByPlaceholderText('Email')).toBeInTheDocument();
        expect(getByPlaceholderText('WhatsApp')).toBeInTheDocument();
        expect(getByPlaceholderText('Cidade')).toBeInTheDocument();
        expect(getByPlaceholderText('UF')).toBeInTheDocument();
        expect(getByText('Cadastrar')).toBeInTheDocument();
    });
});
