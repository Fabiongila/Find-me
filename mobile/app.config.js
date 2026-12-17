// Estende o app.json. A chave do Google Maps vem de uma variável de ambiente
// (guardada no EAS) para não ficar no repositório.
module.exports = ({ config }) => ({
  ...config,
  plugins: [
    ...config.plugins,
    ["react-native-maps", { androidGoogleMapsApiKey: process.env.GOOGLE_MAPS_ANDROID_API_KEY }],
    "./plugins/withWorkManagerStartupDisabled",
  ],
});
