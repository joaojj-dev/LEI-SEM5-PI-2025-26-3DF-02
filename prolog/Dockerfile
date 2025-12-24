FROM swipl:9.2.7

WORKDIR /app

COPY vessel_scheduling_server.pl .

EXPOSE 5000

CMD ["swipl", "-s", "vessel_scheduling_server.pl"]
