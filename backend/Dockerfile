FROM golang:1.26-alpine AS build
WORKDIR /src

COPY go.mod go.sum ./
RUN go mod download

COPY main.go ./
RUN CGO_ENABLED=0 go build -o /kadr-api .

FROM alpine:3.24
COPY --from=build /kadr-api /usr/local/bin/kadr-api
ENTRYPOINT ["/usr/local/bin/kadr-api"]