#!/bin/bash

# generate uniq string
STACK_NAME=$(date +`hostname`%s | sed -e 's/\.//g' -e 's/-//g')
PROJECT_NAME=`basename "$PWD"`
export DOCKER_HOST=10.32.17.224

# build image with uniq string
echo "Building docker image with the tag $STACK_NAME"
docker build -t docker.artifactory.repo.atlas.com/$PROJECT_NAME:$STACK_NAME .

# TODO add docker login to registry

# push image with uniq tag to registry
docker push docker.artifactory.repo.atlas.com/$PROJECT_NAME:$STACK_NAME

# sed in compose file with generated string
sed -i.bak -e "s/TAG_TO_CHANGE/${STACK_NAME}/g" -e "s/URI_TO_CHANGE/${STACK_NAME}/g" -e "s/NET_TO_CHANGE/${STACK_NAME}/g" docker-stack.yml

cat docker-stack.yml
# start stack remotely
docker stack deploy -c docker-stack.yml $STACK_NAME


# wait for ctrl+c for interrupt
trap ctrl_c INT HUP

function ctrl_c() {

    # remove stack remotely
    echo "Removing stack from the swarm"
    docker stack rm $STACK_NAME
    # delete image from repo
    echo "Deleting image from the registry"
    curl -X DELETE --user velislavstoychev:velislavstoychev https://docker.artifactory.repo.atlas.com/v2/$PROJECT_NAME/manifests/$STACK_NAME
    mv docker-stack.yml.bak docker-stack.yml

    ## Delete the leftover networks
    sleep 5
    echo "Clear the leftover networks"
    sleep 5
    
    # This solution only work with proper DNS records. Should be used if posible.
    #DOCKER_HOST_CI=$DOCKER_HOST;
    #for node in $(docker node ls --format '{{ .Hostname }}'); do
    #    export DOCKER_HOST=$node:2376;
    #    docker network rm $(docker network ls --filter label=com.docker.stack.namespace=$STACK_NAME -q) 2> /dev/null || true;
    #done;
    #export DOCKER_HOST=$DOCKER_HOST_CI;
    
    # This solution work without DNS records and should be avoided.
    docker_servers=(10.32.23.167 10.32.23.168 10.32.23.169 10.32.23.170 10.32.17.224 10.32.17.225 10.32.17.226 10.32.17.227)
    for node in ${docker_servers[@]}; do
        echo "Clear the networks from $node";
        export DOCKER_HOST=$node;
        docker network rm $(docker network ls --filter label=com.docker.stack.namespace=$STACK_NAME -q) 2> /dev/null || true;
    done;
    export DOCKER_HOST=${docker_servers[0]};

    exit 0
}

# Check if the stack is up
timeout 10m bash -c -- "while ! curl -sf http://$DOCKER_HOST/$STACK_NAME/admin/manage/health; do date \"+%Y-%m-%d-%H%M%S The service is not ready. Please wait.\" ; sleep 5 ; done"

# Print URLs for testing
echo
echo 
echo "-------------------------------------"
echo "The stack http is accessible at: http://$DOCKER_HOST/${STACK_NAME}/"
#docker stack services $STACK_NAME | awk '{print $2, "---->", $6}'
for serviceid in $(docker stack services $STACK_NAME -q); do
    docker inspect $serviceid --format "Service {{.Spec.Name}} is accessible at http://$DOCKER_HOST:{{range .Endpoint.Ports}}{{.PublishedPort}}{{end}}"
done;
echo "The stack logs are accessible at: http://$DOCKER_HOST:5601/app/kibana#/discover?_g=(refreshInterval:(display:Off,pause:!f,value:0),time:(from:now%2Fw,mode:quick,to:now%2Fw))&_a=(columns:!(_source),index:%27logstash-*%27,interval:auto,query:(query_string:(query:%27program:%20${STACK_NAME}*%27)),sort:!(%27@timestamp%27,desc))"
echo "-------------------------------------"
echo

echo "Press CTRL+C to stop and remove the stack and the image from the registry"

while true; do
    sleep 10
done
