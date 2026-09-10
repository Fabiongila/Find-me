# Find-Me Mobile

Aplicação React Native (Expo, TypeScript) do MVP Find-Me. Visual baseado no design system dos
mockups Stitch (`stitch_mapeamento_de_pessoas_desaparecidas/*/DESIGN.md`), portado para
`src/theme/`.

## Ecrãs → mockups Stitch

| Ecrã | Ficheiro |
|---|---|
| Home | `src/screens/home/HomeScreen.tsx` |
| Pesquisa | `src/screens/search/SearchScreen.tsx` |
| Mapa comunitário | `src/screens/map/MapScreen.tsx` |
| Registar desaparecimento | `src/screens/missing/CreateMissingScreen.tsx` |
| Registar pessoa encontrada | `src/screens/found/CreateFoundScreen.tsx` |
| Registar avistamento | `src/screens/missing/CreateSightingScreen.tsx` |
| Detalhes do caso | `src/screens/missing/MissingDetailsScreen.tsx`, `src/screens/found/FoundDetailsScreen.tsx` |
| Chat | `src/screens/chat/ChatScreen.tsx` |
| Possível correspondência | `src/screens/found/PossibleMatchesScreen.tsx`, `CandidateCompareScreen.tsx` |
| Marcar como encontrado / celebração | `src/screens/missing/CelebrationScreen.tsx` |
| Notificações | `src/screens/notifications/NotificationsScreen.tsx` |
| Perfil e gestão de casos | `src/screens/profile/ProfileScreen.tsx` |

A "Possível Correspondência" **não** usa matching automático/IA (fora do âmbito do MVP): mostra
candidatos filtrados por faixa etária, distância e proximidade de datas, para comparação humana.

## Desenvolvimento

```bash
npm install
cp .env.example .env   # ajustar EXPO_PUBLIC_API_URL para o IP da máquina que corre o backend
npm run start
```

Com o backend a correr localmente e a testar num telemóvel físico via Expo Go, `localhost` no
`.env` não funciona — use o IP da rede local da máquina (ex: `http://192.168.1.10:8000/api/v1`).

`react-native-maps` no Android requer uma chave da Google Maps API em `app.json`
(`android.config.googleMaps.apiKey`) para produção; em desenvolvimento com Expo Go funciona
com limitações.

## Verificação

```bash
npm run typecheck
```
