# WhatsApp Drive n8n

Production-ready solution for controlling Google Drive via WhatsApp messages using n8n workflows and a lightweight microservice.

## Features

- **WhatsApp Commands**: LIST, DELETE, MOVE, SUMMARY, RENAME, UPLOAD
- **Google Drive Integration**: OAuth2-based full drive control
- **AI-Powered Summaries**: Hierarchical summarization using Claude or OpenAI
- **n8n Workflow**: Complete automation with webhook routing
- **Production-Ready**: Comprehensive error handling, logging, testing, and Docker support

## Architecture

WhatsApp Message → WhatsApp Cloud API Webhook → n8n Workflow → Google Drive API
                                                        ↓
                                            Microservice (text extraction & AI summary)
                                                        ↓
                                              WhatsApp Reply via Cloud API



## Prerequisites

- **Node.js** 18.x or 20.x (not 21+)
- **npm** 8+
- **Docker & Docker Compose** (optional, for containerized setup)
- **Meta WhatsApp Business Account** with Cloud API access
- **Google Cloud Project** with Drive API enabled
- **Claude API Key** (preferred) or **OpenAI API Key**
- **LocalTunnel** or **ngrok** for local webhook exposure

## Quick Start

### 1. Clone Repository
git clone https://github.com/yourusername/whatsapp-drive-n8n.git
cd whatsapp-drive-n8n


### 2. Set Up Meta WhatsApp Cloud API

#### 2.1 Create Meta App

1. Go to [Meta Developer Dashboard](https://developers.facebook.com/)
2. Click **Create App** → Choose **Business** type
3. Add **WhatsApp** product to your app
4. Note your **App ID** and **App Secret**

#### 2.2 Configure WhatsApp Business

1. In WhatsApp Dashboard, go to **API Setup**
2. Add a test phone number (your personal number)
3. Generate a **Permanent Access Token**:
   - Go to **Settings** → **System Users**
   - Create system user with admin role
   - Generate token with `whatsapp_business_messaging` and `whatsapp_business_management` permissions
   - **Save this token** (it won't be shown again)
4. Note your **Phone Number ID** (found in API Setup page)

#### 2.3 Configure Webhook (after step 5)

- Callback URL: Your LocalTunnel URL + `/webhook/whatsapp` (e.g., `https://your-subdomain.loca.lt/webhook/whatsapp`)
- Verify Token: Create any string (e.g., `my_verify_token_123`)
- Subscribe to: `messages` field

### 3. Set Up Google Cloud Project

#### 3.1 Create Project & Enable API

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create new project or select existing
3. Navigate to **APIs & Services** → **Library**
4. Search and enable **Google Drive API**

#### 3.2 Configure OAuth Consent Screen

1. Go to **APIs & Services** → **OAuth consent screen**
2. Choose **External** (or Internal for Workspace)
3. Fill required fields:
   - App name: `WhatsApp Drive n8n`
   - User support email: Your email
   - Developer contact: Your email
4. Click **Save and Continue**
5. Add scopes (optional for testing)
6. Add test users: Add your Google account email
7. Click **Save and Continue** → **Back to Dashboard**

#### 3.3 Create OAuth Credentials

1. Go to **APIs & Services** → **Credentials**
2. Click **Create Credentials** → **OAuth client ID**
3. Application type: **Web application**
4. Name: `n8n WhatsApp Drive`
5. **Authorized redirect URIs**: `http://localhost:5678/rest/oauth2-credential/callback`
   - (This will be your n8n OAuth redirect URL)
6. Click **Create**
7. **Save Client ID and Client Secret**

### 4. Install and Configure n8n

#### 4.1 Install n8n Locally

npm install -g n8n



Or use Docker (recommended):

Using docker-compose (includes microservice)
docker-compose up -d

#### 4.2 Start n8n

If installed locally
n8n start

Or via Docker
docker run -it --rm
--name n8n
-p 5678:5678
-v ~/.n8n:/home/node/.n8n
n8nio/n8n


Access n8n at: `http://localhost:5678`

#### 4.3 Import Workflow

1. In n8n, click **Workflows** → **Import from File**
2. Select `n8n/workflow.json` from this repo
3. The workflow will be imported with all nodes

#### 4.4 Configure Credentials in n8n

##### Google Drive OAuth2

1. Click **Credentials** → **Add Credential**
2. Search **Google Drive OAuth2 API**
3. Name: `Google Drive OAuth2`
4. Fill in:
   - **Client ID**: From Google Cloud Console
   - **Client Secret**: From Google Cloud Console
   - **Scopes**: 
     ```
     https://www.googleapis.com/auth/drive.file https://www.googleapis.com/auth/drive.metadata.readonly
     ```
5. Click **Sign in with Google** → Authorize access
6. **Save** credential

##### WhatsApp Token

1. Add credential type: **Header Auth**
2. Name: `WhatsApp Token`
3. Header Name: `Authorization`
4. Value: `Bearer YOUR_WHATSAPP_ACCESS_TOKEN`
5. **Save** credential

### 5. Install and Run Microservice

#### 5.1 Local Setup
cd server
npm install

#### 5.2 Configure Environment
cp .env.example .env

text

Edit `.env`:

PORT=3000
NODE_ENV=development

LLM APIs (at least one required)
CLAUDE_API_KEY=sk-ant-api03-your-key-here
OPENAI_API_KEY=sk-your-openai-key-here
OPEN_ROUTER_KEY=...
Google OAuth (for potential future extensions)
GOOGLE_CLIENT_ID=your-client-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your-client-secret
GOOGLE_REDIRECT_URI=http://localhost:3000/auth/google/callback

WhatsApp (for reference, used in n8n)
WHATSAPP_TOKEN=your-permanent-access-token
WHATSAPP_PHONE_NUMBER_ID=your-phone-number-id


#### 5.3 Run Microservice
Development mode with auto-reload
npm run dev

Production mode
npm start

Run tests
npm test

Lint & format
npm run lint
npm run format


### 6. Expose Webhook URL with LocalTunnel

#### 6.1 Install and Run LocalTunnel

### 6. Expose Webhook URL with LocalTunnel

#### 6.1 Install and cloudflare

cloudflared tunnel -url localhost:5678

Example output:

your url is:https://tabs-presidential-expressions-fixtures.trycloudflare.com 

**Important**: Keep this terminal window open!

#### 6.2 Configure LocalTunnel Bypass

LocalTunnel shows a warning page on first visit. To bypass:

1. Visit the URL in browser: `https://your-custom-subdomain.loca.lt`
2. Click **Continue** (may need to do this once)

Alternatively, add IP Whitelist header in Meta webhook config.

#### 6.3 Update WhatsApp Webhook

1. Go to Meta Developer Dashboard → Your App → WhatsApp → Configuration
2. Under **Webhook**, click **Edit**
3. **Callback URL**: `https://your-custom-subdomain.loca.lt/webhook/whatsapp`
4. **Verify Token**: Same as webhook verify token in n8n workflow (default: `my_verify_token_123`)
5. Click **Verify and Save**
6. Under **Webhook fields**, subscribe to **messages**

### 7. Configure n8n Workflow Settings

1. Open imported workflow in n8n
2. Update **Webhook** node:
   - Path: `/whatsapp` (full URL will be `https://your-subdomain.loca.lt/webhook/whatsapp`)
   - Authentication: None
   - Respond: Immediately
3. Update **Microservice Base URL** in HTTP Request nodes:
   - If running microservice locally: `http://localhost:3000`
   - If using Docker Compose: `http://microservice:3000`
4. Update **WhatsApp Send Message** nodes:
   - URL: `https://graph.facebook.com/v13.0/{{$json["phone_number_id"]}}/messages`
   - Credential: Select `WhatsApp Token`
5. **Activate** workflow (toggle switch in top-right)

### 8. Test Commands

Send messages from your WhatsApp test number to the WhatsApp Business number:

#### LIST Command

LIST /Documents

Expected: Paginated list of files in "Documents" folder.

#### DELETE Command

DELETE /Documents/old_report.pdf

Expected: File deleted, confirmation message.

#### MOVE Command

MOVE /Documents/report.pdf /Reports

Expected: File moved to Archive folder.

#### RENAME Command
RENAME /Documents/draft.pdf final_report.pdf

Expected: File renamed successfully.

#### UPLOAD Command

1. Attach file in WhatsApp
2. Send message: `UPLOAD /Reports Q4_Report.pdf`

Expected: File downloaded from WhatsApp, uploaded to Drive /Reports folder.

#### SUMMARY Command

Expected: AI-generated summary of all PDF/DOC/TXT files in folder (hierarchical chunking with bullet points).


## Troubleshooting

### Common Issues

#### 1. Webhook Not Receiving Messages

- **Check**: LocalTunnel is running and URL is correct in Meta dashboard
- **Check**: Workflow is activated in n8n
- **Check**: Phone number is added as test user in WhatsApp settings
- **Fix**: Return HTTP 200 from webhook within 20 seconds (n8n does this automatically)

#### 2. Google Drive Authorization Failed

- **Check**: Redirect URI matches exactly in Google Console and n8n
- **Check**: Your email is added as test user in OAuth consent screen
- **Check**: Drive API is enabled in Google Cloud project
- **Fix**: Delete and recreate credential, ensure scopes are correct

#### 3. Microservice Connection Error

- **Check**: Microservice is running (`docker-compose ps` or check logs)
- **Check**: URL in n8n HTTP Request nodes is correct
- **Fix**: Use `http://microservice:3000` for Docker Compose, `http://localhost:3000` for local

#### 4. LLM API Errors

- **Check**: API key is valid and has credits
- **Check**: Rate limits not exceeded
- **Fix**: Script implements exponential backoff; wait and retry

#### 5. File Upload Fails

- **Check**: WhatsApp media URL is valid and accessible
- **Check**: File size under WhatsApp limits (16MB for documents)
- **Fix**: Ensure microservice has internet access to download media

### Verification Checklist

- [ ] Meta app created with WhatsApp product added
- [ ] Permanent access token generated and saved
- [ ] Test phone number added in WhatsApp dashboard
- [ ] Google Cloud project created with Drive API enabled
- [ ] OAuth consent screen configured with test user
- [ ] OAuth credentials created with correct redirect URI
- [ ] n8n installed and running on port 5678
- [ ] Workflow imported and credentials configured
- [ ] Microservice running and accessible
- [ ] LocalTunnel exposing n8n webhook URL
- [ ] Webhook URL configured in Meta dashboard and verified
- [ ] Workflow activated in n8n
- [ ] Test message sent from WhatsApp returns response

## Quotas and Limits

### WhatsApp Cloud API

- **Free Tier**: 1,000 free conversations per month
- **Message Limits**: 
  - New businesses: ~250 messages/day (increases with quality rating)
  - Verified businesses: Higher limits
- **Media Size**: Documents up to 100MB, images up to 5MB

### Google Drive API

- **Queries per day**: 1 billion
- **Queries per 100 seconds per user**: 1,000
- **For most use cases**: No practical limit

### LLM APIs

#### Claude (Anthropic)

- **Rate Limits**: Vary by tier (typically 5-50 requests/minute)
- **Token Limits**: Claude 3: 200k tokens per request
- **Pricing**: ~$3-15 per million tokens (model dependent)

#### OpenAI

- **Rate Limits**: Tier-dependent (tier 1: 500 RPM, tier 5: 10,000 RPM)
- **Token Limits**: GPT-4: 128k tokens
- **Pricing**: ~$10-60 per million tokens

## Docker Deployment

### Using Docker Compose (Recommended)
Start all services
docker-compose up -d

View logs
docker-compose logs -f

Stop services
docker-compose down

Services:
- **n8n**: http://localhost:5678
- **Microservice**: http://localhost:3000

### Build Individual Images

Microservice only
cd server
docker build -t whatsapp-drive-microservice .
docker run -p 3000:3000 --env-file .env whatsapp-drive-microservice

