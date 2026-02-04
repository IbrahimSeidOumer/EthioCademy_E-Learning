# live_sessions/consumers.py
import json
from channels.generic.websocket import AsyncWebsocketConsumer
from channels.db import database_sync_to_async

class WebRTCSignalingConsumer(AsyncWebsocketConsumer):
    async def connect(self):
        self.room_name = self.scope['url_route']['kwargs']['room_id']
        self.room_group_name = f"webrtc_{self.room_name}"

        # Join room group
        await self.channel_layer.group_add(
            self.room_group_name,
            self.channel_name
        )
        await self.accept()
        print(f"User joined room: {self.room_name}")

    async def disconnect(self, close_code):
        # Leave room group
        await self.channel_layer.group_discard(
            self.room_group_name,
            self.channel_name
        )
        print(f"User left room: {self.room_name}")

    async def receive(self, text_data):
        data = json.loads(text_data)

        # Handle join messages specially
        if data.get('type') == 'join':
            # Notify others that a user joined
            await self.channel_layer.group_send(
                self.room_group_name,
                {
                    'type': 'user_joined',
                    'message': {
                        'type': 'user-joined',
                        'user_id': data.get('user_id', 'anonymous'),
                        'room_id': self.room_name
                    }
                }
            )
        else:
            # Broadcast signaling messages to the room (offer, answer, candidate)
            await self.channel_layer.group_send(
                self.room_group_name,
                {
                    'type': 'signaling_message',
                    'message': data
                }
            )

    async def signaling_message(self, event):
        message = event['message']

        # Send message to WebSocket (exclude sender if needed)
        await self.send(text_data=json.dumps(message))

    async def user_joined(self, event):
        message = event['message']

        # Send user joined notification to WebSocket
        await self.send(text_data=json.dumps(message))