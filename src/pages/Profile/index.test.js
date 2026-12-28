import React from 'react';
import { render, wait } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Profile from './index';
import api from '../../services/api';

jest.mock('../../services/api', () => ({
    __esModule: true,
    default: {
        post: jest.fn(),
        get: jest.fn(),
        delete: jest.fn(),
    },
}));

describe('Profile page', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        localStorage.clear();
        localStorage.setItem('ongId', 'abc12345');
        localStorage.setItem('ongName', 'ONG Teste');
    });

    it('loads incidents from GET profile and renders them with BRL formatting', async () => {
        api.get.mockResolvedValue({
            data: [
                {
                    id: 1,
                    title: 'Cachorro atropelado',
                    description: 'Precisa de cirurgia',
                    value: 120,
                },
                {
                    id: 2,
                    title: 'Gata resgatada',
                    description: 'Precisa de ração',
                    value: 75.5,
                },
            ],
        });

        const { getByText, findByText } = render(
            <MemoryRouter>
                <Profile />
            </MemoryRouter>
        );

        // Initial render before the request resolves.
        expect(getByText('Casos cadastrados')).toBeInTheDocument();
        expect(getByText(/Bem vinda, ONG Teste/)).toBeInTheDocument();
        expect(getByText('Cadastrar novo caso')).toBeInTheDocument();

        expect(await findByText('Cachorro atropelado')).toBeInTheDocument();
        expect(getByText('Precisa de cirurgia')).toBeInTheDocument();
        expect(getByText('Gata resgatada')).toBeInTheDocument();
        // Intl pt-BR BRL: "R$ 120,00" / "R$ 75,50" (non-breaking space).
        expect(getByText(/R\$\s*120,00/)).toBeInTheDocument();
        expect(getByText(/R\$\s*75,50/)).toBeInTheDocument();

        expect(api.get).toHaveBeenCalledWith('profile', {
            headers: { Authorization: 'abc12345' },
        });
    });

    it('renders an empty list when the ONG has no incidents', async () => {
        api.get.mockResolvedValue({ data: [] });

        const { getByText, container } = render(
            <MemoryRouter>
                <Profile />
            </MemoryRouter>
        );

        expect(getByText('Casos cadastrados')).toBeInTheDocument();
        await wait(() => expect(api.get).toHaveBeenCalled());
        expect(container.querySelectorAll('li')).toHaveLength(0);
    });
});
