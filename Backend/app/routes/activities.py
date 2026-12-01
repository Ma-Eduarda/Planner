from flask import request

from app.helpers.auth import current_user_id, login_required
from app.helpers.exceptions import ResourceNotFoundError
from app.helpers.http import success, validate_json
from app.models import ActivityFrequency, ActivityStatus
from app.routes import api
from app.schemas import ActivityCreateSchema, ActivityUpdateSchema
from app.services import ActivityService

activity_service = ActivityService()


@api.get("/activities")
@login_required
def list_activities():
    frequency = None
    if frequency := request.args.get("frequency"):
        try:
            frequency = ActivityFrequency(frequency)
        except ValueError:
            return {"error": "Frequência inválida"}, 400
    status = None
    if status := request.args.get("status"):
        try:
            status = ActivityStatus(status)
        except ValueError:
            return {"error": "Status inválido"}, 400

    items, cache_state = activity_service.list_activities(
        current_user_id(), frequency=frequency, status=status
    )
    response, status_code = success(items)
    response.headers["X-Cache"] = cache_state  # HIT = veio do cache, MISS = veio do banco
    return response, status_code


@api.post("/activities")
@login_required
@validate_json(ActivityCreateSchema)
def create_activity(payload: ActivityCreateSchema):
    activity = activity_service.create_activity(current_user_id(), payload)
    return success(activity.to_dict(), 201)


@api.get("/activities/<int:activity_id>")
@login_required
def get_activity(activity_id: int):
    try:
        return success(activity_service.get_activity(current_user_id(), activity_id).to_dict())
    except ResourceNotFoundError as error:
        return {"error": str(error)}, 404


@api.patch("/activities/<int:activity_id>")
@login_required
@validate_json(ActivityUpdateSchema)
def update_activity(payload: ActivityUpdateSchema, activity_id: int):
    try:
        activity = activity_service.update_activity(current_user_id(), activity_id, payload)
        return success(activity.to_dict())
    except ResourceNotFoundError as error:
        return {"error": str(error)}, 404


@api.delete("/activities/<int:activity_id>")
@login_required
def delete_activity(activity_id: int):
    try:
        activity_service.delete_activity(current_user_id(), activity_id)
        return "", 204
    except ResourceNotFoundError as error:
        return {"error": str(error)}, 404
