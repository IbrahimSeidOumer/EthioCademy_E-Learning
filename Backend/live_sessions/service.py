# live_sessions/service.py
import uuid
import json
import os
from datetime import timedelta
from django.conf import settings
from google.oauth2.service_account import Credentials
from googleapiclient.discovery import build


def create_google_meet_session(title: str, start_time, duration: int):
    """
    Creates a Google Calendar event with a Google Meet conference.
    Returns meeting details or fallback.
    """
    request_id = str(uuid.uuid4())

    try:
        credentials_json = os.getenv('GOOGLE_SERVICE_ACCOUNT_JSON')
        if not credentials_json:
            raise Exception("Google service account credentials not configured")

        credentials_dict = json.loads(credentials_json)
        credentials = Credentials.from_service_account_info(
            credentials_dict,
            scopes=['https://www.googleapis.com/auth/calendar.events']
        )
        service = build('calendar', 'v3', credentials=credentials)

        end_time = start_time + timedelta(minutes=duration)

        event = {
            'summary': title,
            'start': {'dateTime': start_time.isoformat()},
            'end': {'dateTime': end_time.isoformat()},
            'conferenceData': {
                'createRequest': {
                    'requestId': request_id,
                    'conferenceSolutionKey': {'type': 'hangoutsMeet'}
                }
            },
            'attendees': [],  # Optional: add instructor email
        }

        created_event = service.events().insert(
            calendarId='primary',
            body=event,
            conferenceDataVersion=1
        ).execute()

        meet_link = None
        if 'conferenceData' in created_event:
            for entry in created_event['conferenceData'].get('entryPoints', []):
                if entry.get('entryPointType') == 'video':
                    meet_link = entry.get('uri')
                    break

        return {
            'success': True,
            'join_url': meet_link or created_event.get('hangoutsMeetLink'),
            'meeting_id': created_event['id']
        }

    except Exception as e:
        print(f"Google Meet creation failed: {e}")
        # Fallback fake link (only for dev/testing)
        fallback_id = str(uuid.uuid4())[:11].replace('-', '')
        return {
            'success': False,
            'error': str(e),
            'join_url': f"https://meet.google.com/{fallback_id}",
            'meeting_id': fallback_id
        }


def create_external_meeting(title, start_time, duration, platform='meet'):
    if platform == 'meet':
        return create_google_meet_session(title, start_time, duration)
    return None