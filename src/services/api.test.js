describe('api service', () => {
    const originalEnv = process.env.REACT_APP_API_URL;

    afterEach(() => {
        if (originalEnv === undefined) {
            delete process.env.REACT_APP_API_URL;
        } else {
            process.env.REACT_APP_API_URL = originalEnv;
        }
        jest.resetModules();
    });

    it('defaults baseURL to http://localhost:3333', () => {
        delete process.env.REACT_APP_API_URL;
        jest.resetModules();
        const api = require('./api').default;
        expect(api.defaults.baseURL).toBe('http://localhost:3333');
    });

    it('uses REACT_APP_API_URL when set', () => {
        process.env.REACT_APP_API_URL = 'http://api.example.com:9999';
        jest.resetModules();
        const api = require('./api').default;
        expect(api.defaults.baseURL).toBe('http://api.example.com:9999');
    });
});
