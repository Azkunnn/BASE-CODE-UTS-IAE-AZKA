// frontend-app/src/lib/apolloClient.js
import { ApolloClient, InMemoryCache, split, HttpLink } from "@apollo/client";
import { GraphQLWsLink } from "@apollo/client/link/subscriptions";
import { createClient } from "graphql-ws";
import { getMainDefinition } from "@apollo/client/utilities";


const API_GATEWAY = process.env.NEXT_PUBLIC_API_GATEWAY_URL || "http://localhost:3000";
const GRAPHQL_HTTP = `${API_GATEWAY}/graphql`;
const GRAPHQL_WS = (API_GATEWAY.replace(/^http/, "ws").replace(/^https/, "wss")) + "/graphql";


function getToken() {
if (typeof window === "undefined") return null;
return localStorage.getItem("token");
}


// HTTP link
const httpLink = new HttpLink({
    uri: GRAPHQL_HTTP,
    fetch,
    headers: () => {
        const token = getToken();
        return token ? { Authorization: `Bearer ${token}` } : {};
    },
});


// WebSocket link for subscriptions
let wsLink = null;
try {
wsLink = new GraphQLWsLink(createClient({
url: GRAPHQL_WS,
connectionParams: () => {
const token = getToken();
return token ? { Authorization: `Bearer ${token}` } : {};
},
// optional: lazy: true
}));
} catch (e) {
// In environments where WebSocket is not available (SSR), wsLink may fail to create.
wsLink = null;
}


const splitLink = wsLink
? split(
({ query }) => {
const definition = getMainDefinition(query);
return definition.kind === 'OperationDefinition' && definition.operation === 'subscription';
},
wsLink,
httpLink
)
: httpLink;


const client = new ApolloClient({
link: splitLink,
cache: new InMemoryCache(),
defaultOptions: {
watchQuery: { fetchPolicy: 'network-only' },
query: { fetchPolicy: 'network-only' }
}
});


export default client;