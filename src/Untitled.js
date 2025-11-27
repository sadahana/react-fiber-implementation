<ul>
<li>こうもく１</li>
<li>こうもく１</li>
</ul>

createElement(
    "ul",
    {
        id: "my-list",
        createElement("li",null,"こうもく１"),
        createElement("li",null,"こうもく２"),
        "テキストノード",
        123
    }
)
{
    type: "ul",
    props: {
        id: "my-list",
        children: [
            {
                type: "li",
                props: {

                    children: "こうもく１"
                }
            },
            {
                type: "li",
                props: {      
                    children: "こうもく２"
                }
            },
            {     
                type: "TEXT_ELEMENT",
                props: {
                    nodeValue: "テキストノード",    
                    children: []
                }
            },
            {     
                type: "TEXT_ELEMENT",
                props: {
                    nodeValue: "123",       
                    children: []
                }
            }
        ]
    }
}