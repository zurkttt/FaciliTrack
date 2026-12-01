import logging
from functools import wraps

from django.db import DatabaseError, transaction

from .models import DataRun

log = logging.getLogger(__name__)


def track_run(source):
    def decorate(operation):
        @wraps(operation)
        def tracked(*args, **kwargs):
            try:
                with transaction.atomic():
                    result = operation(*args, **kwargs)
                    if source == DataRun.Source.UTILIZATION:
                        DataRun.objects.create(source=source, succeeded=True, rows_written=result)
                    else:
                        DataRun.objects.create(
                            source=source, succeeded=result.committed,
                            rows_read=result.rows, rows_written=result.created,
                        )
            except Exception:
                try:
                    DataRun.objects.create(source=source, succeeded=False)
                except DatabaseError:
                    log.exception("Could not record failed %s run", source)
                raise
            return result

        return tracked
    return decorate


def source_activity():
    activity = []
    for source in DataRun.Source:
        runs = DataRun.objects.filter(source=source).order_by("-finished_at", "-pk")
        latest = runs.first()
        success = latest if latest and latest.succeeded else runs.filter(succeeded=True).first()
        activity.append({"label": source.label, "latest": latest, "success": success})
    return activity
