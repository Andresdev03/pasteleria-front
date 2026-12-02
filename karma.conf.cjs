// Configuración de las pruebas unitarias del front.
//
// - Jasmine: el framework con el que se escriben las pruebas (describe, it, expect, spyOn).
// - Karma: el "runner" que abre un navegador (Chrome sin ventana), carga las pruebas y muestra el resultado.
// - webpack + Babel: empaquetan los archivos *.spec.js / *.spec.jsx para que el navegador entienda JSX e imports.
// - istanbul + karma-coverage: miden qué líneas del código se ejecutaron en las pruebas (cobertura),
//   y dejan el reporte en coverage/html/index.html.
module.exports = function (config) {
    config.set({
        frameworks: ['jasmine', 'webpack'],

        files: [
            { pattern: 'src/**/*.spec.@(js|jsx)', watched: false },
            // Las imágenes de public/ (como en Vite, se piden desde /img/...).
            { pattern: 'public/img/*', watched: false, included: false, served: true }
        ],
        proxies: { '/img/': '/base/public/img/' },

        preprocessors: {
            'src/**/*.spec.@(js|jsx)': ['webpack']
        },

        webpack: {
            mode: 'development',
            devtool: 'inline-source-map',
            module: {
                rules: [
                    {
                        test: /\.jsx?$/,
                        exclude: /node_modules/,
                        // Permite imports sin extensión ('./carrito'), igual que en Vite.
                        resolve: { fullySpecified: false },
                        use: {
                            loader: 'babel-loader',
                            options: {
                                presets: [
                                    ['@babel/preset-env', { targets: 'last 2 Chrome versions' }],
                                    ['@babel/preset-react', { runtime: 'automatic' }]
                                ],
                                // Agrega los contadores de cobertura al código de la app (no a las pruebas).
                                plugins: [['istanbul', { exclude: ['**/*.spec.js', '**/*.spec.jsx', '**/test-utils.jsx'] }]]
                            }
                        }
                    }
                ]
            },
            resolve: { extensions: ['.js', '.jsx'] }
        },

        // Las pruebas corren en el orden en que están escritas, para que el reporte se lea de corrido.
        client: { jasmine: { random: false } },

        reporters: ['spec', 'coverage'],

        coverageReporter: {
            dir: 'coverage/',
            reporters: [
                { type: 'html', subdir: 'html' },
                { type: 'text-summary' },
                { type: 'text' }
            ]
        },

        browsers: ['ChromeHeadless'],
        singleRun: true
    });
};
