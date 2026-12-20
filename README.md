# QUEST OS

Simulação web do ambiente do Meta Quest/Horizon OS, feita para Chrome Android e GitHub Pages.

## Executar

1. Abra o projeto em HTTPS (GitHub Pages é recomendado).
2. Permita o acesso à câmera quando solicitado.
3. Use o modo Pass-through para câmera real e MediaPipe Hands.
4. Use **VR Box** para dividir a cena em duas perspectivas.
5. Conecte um controle compatível antes de abrir a página ou conecte durante o uso.

## Publicar no GitHub Pages

1. Envie os arquivos para a ramificação `main`.
2. Em **Settings > Pages**, selecione **Deploy from a branch**.
3. Selecione `main` e `/(root)`.
4. Aguarde a implantação e abra a URL HTTPS fornecida pelo GitHub.

## Instalar no Android

No Chrome Android, abra o endereço HTTPS e use **Adicionar à tela inicial**. A PWA pode funcionar em tela cheia e permite gravar na tela inicial.

Uma `.apk` exige empacotamento TWA ou nativo. O serviço pode ser empacotado com Bubblewrap/Android Studio depois que o endereço HTTPS estiver publicado. Câmera, MediaPipe e recursos WebXR continuam sujeitos às permissões e capacidades do Chrome Android.

## Controles

O projeto usa a Gamepad API do navegador. Controles Bluetooth VR Box que apareçam como gamepad serão detectados automaticamente.

## Limitações

- WebXR pode não estar disponível em todos os dispositivos Chrome Android.
- Mixed Reality depende do suporte da câmera e do navegador.
- O Redmi Note 10S não possui o conjunto de sensores de um visor Quest 3.
- A detecção real das mãos depende de HTTPS, câmera disponível e permissão concedida.
