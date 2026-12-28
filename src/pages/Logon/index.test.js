import React from 'react';
import { render, fireEvent, wait } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import Logon from './index';
import api from '../../services/api';

jest.mock('../../services/api', () => ({
    __esModule: true,
    default: {
        post: jest.fn(),
        get: jest.fn(),
        delete: jest.fn(),
    },
}));

function LocationProbe() {
    const location = useLocation();
    return <div data-testid="pathname">{location.pathname}</div>;
}

function renderLogon() {
    return render(
        <MemoryRouter initialEntries={['/']}>
            <Logon />
            <LocationProbe />
        </MemoryRouter>
    );
}

describe('Logon page', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        localStorage.clear();
        window.alert = jest.fn();
    });

    it('renders heading, ID input, Entrar button and register link', () => {
        const { getByText, getByPlaceholderText } = renderLogon();

        expect(getByText('Faça seu logon')).toBeInTheDocument();
        expect(getByPlaceholderText('Sua ID')).toBeInTheDocument();
        expect(getByText('Entrar')).toBeInTheDocument();
        const registerLink = getByText(/Não tenho cadastro/);
        expect(registerLink.closest('a')).toHaveAttribute('href', '/register');
    });

    it('logs in, stores ongId/ongName and navigates to /profile', async () => {
        api.post.mockResolvedValue({ data: { name: 'ONG Teste' } });
        const { getByPlaceholderText, getByText, getByTestId, findByText } = renderLogon();

        fireEvent.change(getByPlaceholderText('Sua ID'), { target: { value: 'abc12345' } });
        fireEvent.click(getByText('Entrar'));

        await findByText('/profile');
        expect(api.post).toHaveBeenCalledWith('sessions', { id: 'abc12345' });
        expect(localStorage.getItem('ongId')).toBe('abc12345');
        expect(localStorage.getItem('ongName')).toBe('ONG Teste');
        expect(getByTestId('pathname')).toHaveTextContent('/profile');
        expect(window.alert).not.toHaveBeenCalled();
    });

    it('alerts and stays on the page when login fails', async () => {
        api.post.mockRejectedValue(new Error('not found'));
        const { getByPlaceholderText, getByText, getByTestId } = renderLogon();

        fireEvent.change(getByPlaceholderText('Sua ID'), { target: { value: 'invalido' } });
        fireEvent.click(getByText('Entrar'));

        await wait(() =>
            expect(window.alert).toHaveBeenCalledWith('Falha no login, tente novamente.')
        );
        expect(api.post).toHaveBeenCalledWith('sessions', { id: 'invalido' });
        expect(localStorage.getItem('ongId')).toBeNull();
        expect(getByTestId('pathname')).toHaveTextContent('/');
    });
});
