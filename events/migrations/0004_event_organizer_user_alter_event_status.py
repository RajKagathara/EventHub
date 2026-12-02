from django.conf import settings
from django.db import migrations, models
import django.db.models.deletion


class Migration(migrations.Migration):

    dependencies = [
        migrations.swappable_dependency(settings.AUTH_USER_MODEL),
        ('events', '0003_event_status'),
    ]

    operations = [
        migrations.AlterField(
            model_name='event',
            name='status',
            field=models.CharField(
                choices=[
                    ('published', 'Published'),
                    ('draft', 'Draft'),
                    ('completed', 'Completed'),
                    ('cancelled', 'Cancelled'),
                ],
                default='published',
                max_length=20,
            ),
        ),
        migrations.AddField(
            model_name='event',
            name='organizer_user',
            field=models.ForeignKey(
                blank=True,
                null=True,
                on_delete=django.db.models.deletion.CASCADE,
                related_name='organized_events',
                to=settings.AUTH_USER_MODEL,
            ),
        ),
    ]
