from datetime import datetime

'''
    Helper functions
'''

# Function to convert a datetime object to a user friendly string
def to_display_datetime(value):
    if isinstance(value, datetime):
        return value.strftime("%d %b %Y, %I:%M %p")

    if isinstance(value, str):
        try:
            parsed = datetime.fromisoformat(value.replace("Z", "+00:00"))
            return parsed.strftime("%d %b %Y, %I:%M %p")
        except ValueError:
            return value

    return str(value)
