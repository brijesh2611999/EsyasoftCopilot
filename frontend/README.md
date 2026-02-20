# Chatbot Standalone - Esyasoft Copilot

A standalone React-based chatbot application with login functionality. This project includes only the chat interface and authentication features, with direct API integration to the backend server.

## Features

- **Login Screen**: Secure authentication with username/password
- **Chat Interface**: Full-featured chatbot UI with conversation management
- **Message History**: View and manage past conversations
- **File Attachments**: Support for image uploads
- **Voice Input**: Speech-to-text functionality
- **Text-to-Speech**: Audio playback of bot responses
- **OCR Support**: Extract text from images

## Prerequisites

- **Node.js** (v18 or higher)
- **npm** (v9 or higher)

## Installation

1. **Clone or extract the project**

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Environment Configuration:**
   
   The `.env` file is already configured with the backend URL:
   ```env
   VITE_API_URL=http://10.119.1.66:8014
   ```
   
   You can modify this if your backend is hosted elsewhere.

## Running the Application

### Development Mode

```bash
npm run dev
```

The application will start on `http://localhost:3000`

### Production Build

```bash
npm run build
```

The production build will be created in the `dist/` directory.

### Preview Production Build

```bash
npm run preview
```

## API Integration

This application connects directly to the backend server at `http://10.119.1.66:8014` without using a proxy. All API calls are made through the axios client configured in `src/services/axiosClient.ts`.

### Integrated API Endpoints

The following endpoints are integrated:

#### Authentication APIs
- `POST /Login` - User login
- `POST /Logout` - User logout
- `POST /api/auth/refresh` - Refresh authentication token

#### Conversation APIs
- `POST /MRDynamicAPI/Conversation/createConversation` - Create new conversation
- `POST /MRDynamicAPI/Conversation/listConversation` - List all conversations
- `POST /MRDynamicAPI/Conversation/getConversation` - Get conversation details
- `POST /MRDynamicAPI/Conversation/updateConversation` - Update conversation
- `POST /MRDynamicAPI/Conversation/deleteConversation` - Delete conversation

#### Message APIs
- `POST /MRDynamicAPI/Messages/createMessage` - Send a message
- `POST /MRDynamicAPI/Messages/listMessage` - List messages in a conversation
- `POST /MRDynamicAPI/Messages/getMessage` - Get message details
- `POST /MRDynamicAPI/Messages/deleteMessage` - Delete a message

#### Attachment APIs
- `POST /uniServe_UploadImageFile` - Upload image attachments
- `POST /MRDynamicAPI/Attachment/getAttachment` - Get attachment details

#### Additional APIs
- `POST /api/ocr/extract-text` - Extract text from images (OCR)
- `POST /api/speech-service/transcribe` - Transcribe audio to text
- `POST /api/speech-service` - Text-to-speech synthesis

## Project Structure

```
chatbot-standalone/
├── public/
│   └── images/              # Static images (login background, logo, etc.)
├── src/
│   ├── app/                 # Main App component
│   ├── app-providers/       # Redux and theme providers
│   ├── components/
│   │   ├── auth/           # Authentication components (ProtectedRoute, etc.)
│   │   ├── chat/           # Chat UI components
│   │   └── modals/         # Modal dialogs
│   ├── config/             # Configuration constants
│   ├── hooks/              # Custom React hooks
│   ├── layouts/            # Layout components (CopilotLayout, Sidebar, etc.)
│   ├── pages/
│   │   ├── LoginPage/      # Login page and components
│   │   └── CoPilotPage/    # Main chat page
│   ├── routes/             # Application routing
│   ├── services/
│   │   ├── api.ts          # API service functions
│   │   └── axiosClient.ts  # Axios configuration with interceptors
│   ├── store/              # Redux store and slices
│   ├── theme/              # Mantine theme configuration
│   ├── types/              # TypeScript type definitions
│   ├── utils/              # Utility functions
│   └── main.tsx            # Application entry point
├── .env                    # Environment variables
├── package.json            # Dependencies and scripts
├── tsconfig.json           # TypeScript configuration
└── vite.config.ts          # Vite configuration (NO PROXY)
```

## Technologies Used

- **React 19** - UI library
- **TypeScript** - Type safety
- **Vite** - Build tool and dev server
- **Mantine UI** - Component library
- **Redux Toolkit** - State management
- **React Router** - Routing
- **Axios** - HTTP client (direct API calls, no proxy)
- **React Icons** - Icon library

## Key Differences from Original Project

1. **No Proxy Configuration**: Direct API calls to `http://10.119.1.66:8014`
2. **No Mock Service Worker (MSW)**: All API calls go to the real backend
3. **Simplified Structure**: Only chat and login features included
4. **No Dashboard Pages**: Removed Theft Detection, Asset Health, Defaulter Analysis, Consumer Indexation, and Load Forecasting dashboards

## Authentication

The application uses token-based authentication:
- Access tokens are stored in `localStorage`
- Refresh tokens are used to renew expired access tokens
- Automatic token refresh on 401 responses
- Logout clears all stored tokens

## Development Notes

- The axios client automatically attaches the Bearer token to all requests (except login)
- All API responses are intercepted to handle 401 errors and refresh tokens
- The application uses Redux for state management (auth, chat, settings)
- Protected routes redirect to login if user is not authenticated

## Support

For questions or issues, please contact the development team.

## License

Private - Esyasoft Internal Use Only
